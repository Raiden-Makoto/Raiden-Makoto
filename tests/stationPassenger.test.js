import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { build } from 'esbuild'
import { TERMINUS } from '../src/utils/terminusMovement.js'
import { TERMINUS_TRAIN, terminusTrainArrivalPose, terminusTrainDoors, terminusTrainStopX } from '../src/utils/terminusTrain.js'

// Exercise the real station controller with deterministic frames and captured hooks.
const hookSource = `
export const store = { states: [], refs: [], records: [], pending: [], dirty: false };
export function begin() { store.s = 0; store.r = 0; store.e = 0; store.pending = []; store.dirty = false; }
export function reset() { store.states = []; store.refs = []; store.records = []; begin(); }
export function useState(initial) {
  const i = store.s++;
  if (!(i in store.states)) store.states[i] = typeof initial === 'function' ? initial() : initial;
  return [store.states[i], value => {
    const next = typeof value === 'function' ? value(store.states[i]) : value;
    if (!Object.is(next, store.states[i])) { store.states[i] = next; store.dirty = true; }
  }];
}
export function useRef(initial) { const i = store.r++; return store.refs[i] ??= { current: initial }; }
function effect(fn, deps, layout) {
  const i = store.e++, previous = store.records[i];
  if (!previous || deps.some((value, index) => !Object.is(value, previous.deps[index]))) {
    const record = { fn, deps, layout, cleanup: previous?.cleanup };
    store.records[i] = record; store.pending.push(record);
  }
}
export function useEffect(fn, deps) { effect(fn, deps, false); }
export function useLayoutEffect(fn, deps) { effect(fn, deps, true); }
export const useCallback = fn => fn;
export const memo = fn => fn;
export function commit() {
  for (const record of store.pending.sort((a, b) => Number(b.layout) - Number(a.layout))) {
    record.cleanup?.(); record.cleanup = record.fn();
  }
}
export function cleanup() { for (const record of store.records) record.cleanup?.(); }
`
const root = fileURLToPath(new URL('../', import.meta.url))
const temporary = mkdtempSync(path.join(tmpdir(), 'station-passenger-test-'))
const bundle = await build({
  stdin: {
    contents: "import Station from './src/components/TerminusStation.jsx'; import Train from './src/components/TerminusTrain.jsx'; import {renderToStaticMarkup} from 'react-dom/server'; import {createElement} from 'react'; import * as hooks from 'passenger-test-hooks'; export {Station,hooks}; export const trainMarkup = () => renderToStaticMarkup(createElement(Train,{destination:'Test',controllerRef:{current:null},onPhaseChange:()=>{},boarded:false}));",
    resolveDir: root,
  },
  plugins: [{ name: 'capture-station-hooks', setup(builder) {
    builder.onResolve({ filter: /^passenger-test-hooks$/ }, () => ({ path: 'hooks', namespace: 'test' }))
    builder.onLoad({ filter: /.*/, namespace: 'test' }, () => ({ contents: hookSource }))
    builder.onLoad({ filter: /TerminusStation\.jsx$/ }, ({ path: filename }) => ({
      contents: readFileSync(filename, 'utf8').replace("from 'react'", "from 'passenger-test-hooks'"),
      loader: 'jsx', resolveDir: path.dirname(filename),
    }))
  } }],
  bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', write: false,
  loader: { '.css': 'empty', '.png': 'dataurl', '.pdf': 'dataurl', '.wav': 'dataurl' },
})
const bundlePath = path.join(temporary, 'station.cjs')
writeFileSync(bundlePath, bundle.outputFiles[0].text)
const { Station, hooks, trainMarkup } = createRequire(import.meta.url)(bundlePath)
after(() => rmSync(temporary, { recursive: true, force: true }))

function visit(node, callback) {
  if (Array.isArray(node)) { node.forEach((child) => visit(child, callback)); return }
  if (!node?.props) return
  callback(node)
  visit(node.props.children, callback)
}

function stationHarness(direction, passenger = null) {
  hooks.reset()
  const frames = new Map()
  let frameId = 0
  let time = 0
  let tree
  let trainProps
  const dom = {}
  const originalWindow = globalThis.window
  const originalDocument = globalThis.document
  globalThis.window = {
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: (callback) => { frames.set(++frameId, callback); return frameId },
    cancelAnimationFrame: (id) => frames.delete(id),
    addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout,
  }
  globalThis.document = { body: { style: { overflow: '' } } }
  const props = {
    spawn: TERMINUS.spawn, variant: 'station', stationName: 'QwenInferenceEngine Station',
    project: { title: 'QwenInferenceEngine' },
    arrivalJourney: passenger ? { destination: 'QwenInferenceEngine', direction, passenger } : null,
  }
  function render() {
    do {
      hooks.begin()
      tree = Station(props)
      visit(tree, (node) => {
        if (node.props.controllerRef) {
          trainProps = node.props
          node.props.controllerRef.current ??= {
            phase: 'open', direction, x: terminusTrainStopX(TERMINUS.width, direction),
            doors: terminusTrainDoors(TERMINUS.width, direction), unlockAudio() {},
          }
        }
        if (typeof node.type !== 'string' || !node.props.ref || node.props.ref.current) return
        const element = {
          style: { setProperty(name, value) { this[name] = value } }, dataset: {}, events: {},
          clientWidth: TERMINUS.width, clientHeight: TERMINUS.height, offsetHeight: 285,
          open: false, focus() {}, contains: () => true,
          addEventListener(name, callback) { this.events[name] = callback }, removeEventListener() {},
          getBoundingClientRect: () => ({ left: 0, top: 0 }),
        }
        node.props.ref.current = element
        dom[node.props.className] = element
      })
      hooks.commit()
    } while (hooks.store.dirty)
  }
  function checkCharacter() {
    const characters = []
    visit(tree, (node) => { if (node.type?.name === 'StationCharacter') characters.push(node) })
    assert.equal(characters.length, 1)
    const walker = dom['station-walker']
    assert.equal(walker.dataset.hiddenOnTrain, undefined)
    assert.notEqual(walker.style.visibility, 'hidden')
    visit(tree, (node) => {
      if (node.props.className === 'station-walker') {
        assert.equal(node.props.ref.current, walker)
        assert.equal(node.props['data-hidden-on-train'], undefined)
      }
    })
  }
  render()
  return {
    dom, render, checkCharacter,
    get train() { return trainProps },
    get rider() { return hooks.store.states[3] },
    get passenger() { return hooks.store.states[4] },
    select() {
      visit(tree, (node) => {
        if (node.props.onSelectProject) node.props.onSelectProject({ title: direction === -1 ? 'QNetGAN (v3)' : 'HikariLM' })
      })
      render()
    },
    openDoors() { trainProps.onPhaseChange('open'); render() },
    board() {
      visit(tree, (node) => { if (node.props.className === 'terminus-board-button') node.props.onClick() })
      render()
    },
    advanceUntil(state) {
      for (let i = 0; i < 300 && hooks.store.states[3] !== state; i++) {
        time += [16, 33, 17, 48][i % 4]
        const pending = [...frames.values()]
        frames.clear()
        pending.forEach((callback) => callback(time))
        if (hooks.store.dirty) render()
        checkCharacter()
      }
      assert.equal(hooks.store.states[3], state)
    },
    cleanup() {
      hooks.cleanup()
      globalThis.window = originalWindow
      globalThis.document = originalDocument
    },
  }
}

test('train door overlay contains no replacement character', () => {
  const markup = trainMarkup()
  assert.ok(markup.includes('terminus-train-front'))
  assert.equal((markup.match(/data-door-leaf=/g) || []).length, 4)
  assert.ok(!markup.includes('station-walker-figure'))
})

for (const direction of [-1, 1]) {
  test(`the same visible character boards, rides, and gets off a ${direction === -1 ? 'leftbound' : 'rightbound'} train`, () => {
    const source = stationHarness(direction)
    let passenger
    try {
      source.select()
      source.openDoors()
      source.checkCharacter()
      source.board()
      source.advanceUntil('boarded')
      passenger = source.passenger
      assert.ok(TERMINUS_TRAIN.doorCenters.includes(passenger.doorCenter))
      assert.equal(source.dom['station-walker'].style.zIndex, '3')
      const movingX = terminusTrainStopX(TERMINUS.width, direction) + direction * 100
      source.train.onTransitFrame({ x: movingX, blackout: 0.2 })
      assert.ok(source.dom['station-walker'].style.transform.startsWith(`translate3d(${movingX + passenger.doorCenter}px,`))
      source.checkCharacter()
    } finally { source.cleanup() }

    const destination = stationHarness(direction, passenger)
    try {
      for (const elapsed of [0, 500, 1500, TERMINUS_TRAIN.arrivalDuration]) {
        destination.train.onTransitFrame(terminusTrainArrivalPose(elapsed, TERMINUS.width, { direction }))
        destination.checkCharacter()
      }
      destination.openDoors()
      assert.equal(destination.dom['station-walker'].style.zIndex, '3')
      destination.dom['terminus-viewport'].events.keydown({ key: 'ArrowDown', preventDefault() {} })
      destination.render()
      destination.advanceUntil('platform')
      assert.equal(destination.dom['station-walker'].style.zIndex, '6')
      assert.equal(destination.train.leaveEmpty, true)
      const standing = destination.dom['station-walker'].style.transform
      destination.train.onTransitFrame({ x: direction * 2000, blackout: 0 })
      assert.equal(destination.dom['station-walker'].style.transform, standing)
      destination.checkCharacter()
    } finally { destination.cleanup() }
  })
}
