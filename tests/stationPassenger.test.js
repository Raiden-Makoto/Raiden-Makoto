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
import { journeyStationPath, TERMINUS_DESTINATION } from '../src/utils/stationRoutes.js'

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
    contents: "import Station from './src/components/TerminusStation.jsx'; import Train from './src/components/TerminusTrain.jsx'; import Display from './src/components/ProjectStationDisplay.jsx'; import Card from './src/components/ProjectCard.jsx'; import {renderToStaticMarkup} from 'react-dom/server'; import {createElement} from 'react'; import * as hooks from 'passenger-test-hooks'; export {Station,hooks}; export const displayMarkup = project => renderToStaticMarkup(createElement(Display,{project,canTravel:true})); export const cardMarkup = project => renderToStaticMarkup(createElement(Card,{project})); export const trainMarkup = (props = {}) => renderToStaticMarkup(createElement(Train,{destination:'Test',controllerRef:{current:null},onPhaseChange:()=>{},boarded:false,...props}));",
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
  loader: { '.css': 'empty', '.png': 'dataurl', '.pdf': 'dataurl', '.wav': 'dataurl', '.mp3': 'dataurl' },
})
const bundlePath = path.join(temporary, 'station.cjs')
writeFileSync(bundlePath, bundle.outputFiles[0].text)
const { Station, hooks, trainMarkup, displayMarkup, cardMarkup } = createRequire(import.meta.url)(bundlePath)
after(() => rmSync(temporary, { recursive: true, force: true }))

function visit(node, callback) {
  if (Array.isArray(node)) { node.forEach((child) => visit(child, callback)); return }
  if (!node?.props) return
  callback(node)
  visit(node.props.children, callback)
}

function stationHarness(direction, passenger = null, { variant = 'station' } = {}) {
  hooks.reset()
  const frames = new Map()
  const timers = new Map()
  const journeys = []
  const windowEvents = {}
  let exits = 0
  let frameId = 0
  let time = 0
  let tree
  let trainProps
  let trainKey
  const dom = {}
  const originalWindow = globalThis.window
  const originalDocument = globalThis.document
  globalThis.window = {
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: (callback) => { frames.set(++frameId, callback); return frameId },
    cancelAnimationFrame: (id) => frames.delete(id),
    addEventListener(name, callback) { windowEvents[name] = callback },
    removeEventListener(name) { delete windowEvents[name] },
    setTimeout: (callback) => { timers.set(++frameId, callback); return frameId },
    clearTimeout: (id) => timers.delete(id),
  }
  globalThis.document = { body: { style: { overflow: '' } } }
  const props = {
    spawn: TERMINUS.spawn, variant, stationName: variant === 'terminus' ? 'Cui Station' : 'QwenInferenceEngine Station',
    project: { title: 'QwenInferenceEngine' },
    arrivalJourney: passenger ? { destination: variant === 'terminus' ? TERMINUS_DESTINATION : 'QwenInferenceEngine', direction, passenger } : null,
    onTravel: (journey) => journeys.push(journey),
    onExit: () => { exits++ },
  }
  function render() {
    do {
      hooks.begin()
      tree = Station(props)
      visit(tree, (node) => {
        if (node.props.controllerRef) {
          trainProps = node.props
          if (node.key !== trainKey) {
            trainKey = node.key
            const travelDirection = node.props.arrivalDirection ?? node.props.direction
            node.props.controllerRef.current = {
              phase: 'open', direction: travelDirection, departureDirection: node.props.direction, x: terminusTrainStopX(TERMINUS.width, travelDirection),
              doors: terminusTrainDoors(TERMINUS.width, travelDirection), unlockAudio() {},
            }
          }
        }
        if (typeof node.type !== 'string' || !node.props.ref || node.props.ref.current) return
        const element = {
          style: { setProperty(name, value) { this[name] = value } }, dataset: {}, events: {},
          clientWidth: TERMINUS.width, clientHeight: TERMINUS.height, offsetHeight: 285,
          open: false, focus() {}, contains: (target) => Boolean(target),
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
  const findButton = (label) => {
    let button
    visit(tree, (node) => { if (node.type === 'button' && node.props.children === label) button = node })
    return button
  }
  function advanceFrames(count) {
    for (let i = 0; i < count; i++) {
      time += [16, 33, 17, 48][i % 4]
      const pending = [...frames.values()]
      frames.clear()
      pending.forEach((callback) => callback(time))
      if (hooks.store.dirty) render()
      checkCharacter()
    }
  }
  return {
    dom, render, checkCharacter, advanceFrames,
    blur() { windowEvents.blur?.(); render() },
    focusOut() { dom['terminus-viewport'].events.focusout({ relatedTarget: null }); render() },
    journeys,
    get exits() { return exits },
    get endRideButton() { return findButton('End Ride') },
    get exitButton() { return findButton('EXIT') },
    get train() { return trainProps },
    get serviceKey() { return trainKey },
    get rider() { return hooks.store.states[3] },
    get passenger() { return hooks.store.states[4] },
    artwork() {
      let artworkNode
      visit(tree, (node) => { if (node.props && 'isTerminus' in node.props && 'stationName' in node.props) artworkNode = node })
      assert.ok(artworkNode, 'TerminusArtwork must be rendered')
      return artworkNode.type(artworkNode.props)
    },
    posters() {
      const nodes = []
      visit(tree, (node) => { if (node.type?.name === 'PublicationPoster') nodes.push(node) })
      return nodes
    },
    select() {
      let selectProject
      visit(tree, (node) => {
        selectProject ??= node.props.onSelectProject ?? node.props.onProjectSelect
      })
      assert.ok(selectProject, 'A project station selector must be available')
      selectProject({ title: direction === -1 ? 'QNetGAN (v3)' : 'HikariLM' })
      render()
    },
    setTrainPhase(phase) { trainProps.controllerRef.current.phase = phase; trainProps.onPhaseChange(phase); render() },
    openDoors() { this.setTrainPhase('open') },
    endRide() { const button = findButton('End Ride'); assert.equal(button.props.disabled, false); button.props.onClick(); render() },
    finishTrain() { this.setTrainPhase('gone'); for (const callback of timers.values()) callback(); timers.clear() },
    board() {
      visit(tree, (node) => { if (node.props.className === 'terminus-board-button') node.props.onClick() })
      render()
    },
    advanceUntil(state) {
      for (let i = 0; i < 300 && hooks.store.states[3] !== state; i++) {
        advanceFrames(1)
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

test('train door overlay contains no replacement character and shows a car number on the stripe', () => {
  const markup = trainMarkup()
  assert.ok(markup.includes('terminus-train-front'))
  assert.equal((markup.match(/data-door-leaf=/g) || []).length, 4)
  assert.ok(!markup.includes('station-walker-figure'))
  assert.ok(!markup.includes('<mask'))
  assert.ok(markup.includes('fill-rule="evenodd"'))
  assert.ok(!markup.includes('M · PROJECT LINE'))
  assert.ok(!markup.includes('>01<'))
  const carLabels = [...markup.matchAll(/<text[^>]*y="239"[^>]*>(\d+)<\/text>/g)].map((match) => Number(match[1]))
  assert.equal(carLabels.length, 2)
  assert.equal(carLabels[0], carLabels[1])
  assert.ok(Number.isInteger(carLabels[0]) && carLabels[0] >= 9701 && carLabels[0] <= 9791)
})

test('Project Line window banner appears in the large window beside Door 1 going right and Door 2 going left', () => {
  const rightMarkup = trainMarkup({ direction: 1, arrivalDirection: 1 })
  assert.ok(rightMarkup.includes('data-window-line-sign="right"'))
  assert.ok(rightMarkup.includes('<rect x="890" y="96" width="244" height="38"'))
  assert.ok(!rightMarkup.includes('<rect x="586" y="96"'))
  assert.ok(rightMarkup.includes('>M</text>'))
  assert.ok(rightMarkup.includes('font-size="14">Project Line</text>'))
  assert.ok(!rightMarkup.includes('M · PROJECT LINE'))
  assert.ok(!rightMarkup.includes('>01<'))

  const leftMarkup = trainMarkup({ direction: -1, arrivalDirection: -1 })
  assert.ok(leftMarkup.includes('data-window-line-sign="left"'))
  assert.ok(leftMarkup.includes('<rect x="586" y="96" width="244" height="38"'))
  assert.ok(!leftMarkup.includes('<rect x="890" y="96"'))
  assert.ok(leftMarkup.includes('>M</text>'))
  assert.ok(leftMarkup.includes('font-size="14">Project Line</text>'))
  assert.ok(!leftMarkup.includes('M · PROJECT LINE'))
  assert.ok(!leftMarkup.includes('>01<'))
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

test('End Ride immediately summons a leftbound return train when the platform is clear', () => {
  const station = stationHarness(-1)
  try {
    assert.equal(station.endRideButton.props.disabled, false)
    station.endRide()
    assert.equal(station.train.destination, TERMINUS_DESTINATION)
    assert.equal(station.train.direction, -1)
    assert.equal(station.endRideButton.props.disabled, true)
    assert.equal(station.rider, 'platform')
    assert.deepEqual(station.journeys, [])
  } finally { station.cleanup() }
})

test('End Ride queues behind the departing train, then returns the passenger to an accessible terminus', () => {
  const visitor = { doorCenter: 1260, height: 222.3, feetY: 306 }
  const station = stationHarness(1, visitor)
  let journey
  try {
    assert.equal(station.endRideButton.props.disabled, true)
    station.openDoors()
    station.dom['terminus-viewport'].events.keydown({ key: 's', preventDefault() {} })
    station.render()
    station.advanceUntil('platform')
    station.setTrainPhase('closing')
    const leaving = station.serviceKey
    station.endRide()
    assert.equal(station.endRideButton.props.disabled, true)
    assert.equal(station.serviceKey, leaving, 'Do not replace a visible train while it is still leaving')
    assert.equal(station.train.leaveEmpty, true)
    station.finishTrain()
    assert.equal(station.train.destination, TERMINUS_DESTINATION)
    assert.equal(station.train.direction, -1)
    assert.equal(station.train.arrivalDirection, -1)
    assert.equal(station.train.arrivalMode, false)
    assert.deepEqual(station.journeys, [], 'Summoning a train must not navigate before boarding and departure')
    station.openDoors()
    station.board()
    station.advanceUntil('boarded')
    station.finishTrain()
    assert.equal(station.journeys.length, 1)
    journey = station.journeys[0]
    assert.equal(journeyStationPath(journey), '/terminus')
    assert.equal(journey.direction, -1)
    assert.equal(journey.carNumber, station.train.carNumber)
    assert.ok(Number.isInteger(journey.carNumber) && journey.carNumber >= 9701 && journey.carNumber <= 9791)
  } finally { station.cleanup() }

  const terminus = stationHarness(journey.direction, journey.passenger, { variant: 'terminus' })
  try {
    assert.equal(terminus.endRideButton, undefined)
    assert.equal(terminus.exitButton.props.disabled, true)
    terminus.openDoors()
    terminus.dom['terminus-viewport'].events.keydown({ key: 'ArrowDown', preventDefault() {} })
    terminus.render()
    terminus.advanceUntil('platform')
    terminus.checkCharacter()
    assert.equal(terminus.train.leaveEmpty, true)
    assert.equal(terminus.exitButton.props.disabled, false)
    terminus.exitButton.props.onClick()
    assert.equal(terminus.exits, 1)
  } finally { terminus.cleanup() }
})

test('the terminus sends its empty train left, then summons the next outbound service from the left', () => {
  for (const arrivalDirection of [-1, 1]) {
    const passenger = { doorCenter: 1260, height: 222.3, feetY: 306 }
    const terminus = stationHarness(arrivalDirection, passenger, { variant: 'terminus' })
    try {
      assert.equal(terminus.train.arrivalDirection, arrivalDirection)
      assert.equal(terminus.train.direction, -1)
      assert.equal(terminus.train.leaveEmpty, false)
      terminus.openDoors()
      terminus.dom['terminus-viewport'].events.keydown({ key: 's', preventDefault() {} })
      terminus.render()
      terminus.advanceUntil('platform')
      assert.equal(terminus.train.leaveEmpty, true)
      assert.equal(terminus.train.controllerRef.current.departureDirection, -1)
      terminus.finishTrain()
      terminus.select()
      assert.equal(terminus.train.arrivalMode, false)
      assert.equal(terminus.train.arrivalDirection, 1)
      assert.equal(terminus.train.direction, 1)
    } finally { terminus.cleanup() }
  }
})

test('blur and focus changes never cancel or snap a character during a door crossing', () => {
  const station = stationHarness(1)
  let passenger
  try {
    station.select()
    station.openDoors()
    station.board()
    station.advanceFrames(45)
    assert.equal(station.rider, 'boarding')
    const before = station.dom['station-walker'].style.transform
    station.blur()
    station.focusOut()
    assert.equal(station.rider, 'boarding')
    assert.equal(station.dom['station-walker'].style.transform, before)
    station.advanceUntil('boarded')
    passenger = station.passenger
  } finally { station.cleanup() }

  const destination = stationHarness(1, passenger)
  try {
    destination.openDoors()
    destination.dom['terminus-viewport'].events.keydown({ key: 's', preventDefault() {} })
    destination.render()
    destination.advanceFrames(15)
    assert.equal(destination.rider, 'disembarking')
    const before = destination.dom['station-walker'].style.transform
    destination.blur()
    destination.focusOut()
    assert.equal(destination.rider, 'disembarking')
    assert.equal(destination.dom['station-walker'].style.transform, before)
    destination.advanceUntil('platform')
    assert.equal(destination.dom['station-walker'].dataset.gait, 'depth', 'Keep the same pose at rest after disembarking')
    destination.checkCharacter()
  } finally { destination.cleanup() }
})

for (const lastDeparture of [-1, 1]) {
  test(`End Ride approaches opposite the last ${lastDeparture === -1 ? 'leftbound' : 'rightbound'} departure and takes the passenger left to the terminus`, () => {
    const visitor = { doorCenter: 1260, height: 222.3, feetY: 306 }
    const station = stationHarness(lastDeparture, visitor)
    try {
      station.openDoors()
      station.dom['terminus-viewport'].events.keydown({ key: 's', preventDefault() {} })
      station.render()
      station.advanceUntil('platform')
      if (lastDeparture === -1) {
        // Exercise a request queued while the previous leftbound train is still leaving.
        station.setTrainPhase('departing')
        station.endRide()
        station.finishTrain()
      } else {
        // Exercise a request made after the previous train has already cleared the station.
        station.finishTrain()
        station.endRide()
      }
      assert.equal(station.train.arrivalDirection, -lastDeparture)
      assert.equal(station.train.direction, -1)
      assert.equal(station.train.controllerRef.current.direction, -lastDeparture)
      assert.equal(station.train.controllerRef.current.departureDirection, -1)
      station.openDoors()
      station.board()
      station.advanceUntil('boarded')
      const doorwayX = terminusTrainStopX(TERMINUS.width, -lastDeparture) + station.passenger.doorCenter
      assert.ok(station.dom['station-walker'].style.transform.startsWith(`translate3d(${doorwayX}px, 646px, 0)`))
      station.finishTrain()
      assert.equal(station.journeys[0].direction, -1)
      assert.equal(journeyStationPath(station.journeys[0]), '/terminus')
      station.checkCharacter()
    } finally { station.cleanup() }
  })
}


test('future stations replace private project content with a framed construction display and cones', () => {
  const project = { title: 'Future project', releaseDate: '2999-01-01', description: 'Private description', technologies: ['Private stack'], image: 'future.png', projectUrl: 'https://example.com/private' }
  const html = displayMarkup(project)
  assert.equal((html.match(/class="station-construction-poster"/g) || []).length, 2)
  assert.ok(html.includes('worker digging beside traffic cones'))
  assert.ok(html.includes('Construction barricade with a hard hat and striped safety rails'))
  for (const expected of ['station-project-details', 'station-construction-poster', 'This station is under construction', 'Grand opening:', 'station-construction-cones', 'dateTime="2999-01-01"']) assert.ok(html.includes(expected), expected)
  for (const forbidden of ['station-project-image', '<img', 'Private description', 'Private stack', 'example.com/private', 'Something awesome', 'Project image']) assert.ok(!html.includes(forbidden), forbidden)
  assert.equal(cardMarkup(project), '')
})

test('released projects without images retain their details without an empty image panel', () => {
  const html = displayMarkup({ title: 'Released project', releaseDate: '2000-01-01', description: 'Public description', technologies: ['R'], projectUrl: 'https://example.com/project' })
  assert.ok(html.includes('Public description'))
  assert.ok(html.includes('View Project'))
  assert.ok(!html.includes('station-project-image'))
  assert.ok(!html.includes('station-construction'))
})

for (const variant of ['terminus', 'station']) {
  test(`${variant} displays a smaller instruction banner under the station name banner`, () => {
    const station = stationHarness(1, null, { variant })
    try {
      const artwork = station.artwork()
      const rects = []
      const texts = []
      visit(artwork, (node) => {
        if (node.type === 'rect') rects.push(node.props)
        if (node.type === 'text') texts.push(node.props)
      })
      const nameBanner = rects.find((rect) => rect.x === '570' && rect.y === '110')
      const hintBanner = rects.find((rect) => rect.x === '600' && rect.y === '202')
      const hintText = texts.find((text) => text.children === 'Pick a destination using the map to view a project')
      assert.ok(nameBanner, 'Station name banner must exist')
      assert.ok(hintBanner, 'Instruction banner must exist')
      assert.ok(Number(hintBanner.width) < Number(nameBanner.width))
      assert.ok(Number(hintBanner.height) < Number(nameBanner.height))
      assert.ok(Number(hintBanner.y) > Number(nameBanner.y) + Number(nameBanner.height))
      assert.ok(hintText, 'Instruction banner text must be rendered')
    } finally { station.cleanup() }
  })
}

test('publication posters render outside SVG foreignObject only on the terminus', () => {
  const terminus = stationHarness(1, null, { variant: 'terminus' })
  try {
    const artwork = terminus.artwork()
    let foreignObjects = 0
    visit(artwork, (node) => { if (node.type === 'foreignObject') foreignObjects++ })
    assert.equal(foreignObjects, 0)
    assert.equal(terminus.posters().length, 4)
  } finally { terminus.cleanup() }

  const station = stationHarness(1, null, { variant: 'station' })
  try {
    const artwork = station.artwork()
    let foreignObjects = 0
    visit(artwork, (node) => { if (node.type === 'foreignObject') foreignObjects++ })
    assert.equal(foreignObjects, 0)
    assert.equal(station.posters().length, 0)
  } finally { station.cleanup() }
})
