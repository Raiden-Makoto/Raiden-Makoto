import assert from 'node:assert/strict'
import test from 'node:test'
import { PROJECT_LINE_PROJECTS, neighboringProjects, projectTravelDirection } from '../src/utils/projectLine.js'

test('Previous and Next follow the map order and stop at the ends of the line', () => {
  assert.equal(PROJECT_LINE_PROJECTS[0].title, 'QNetGAN (v3)')
  assert.equal(PROJECT_LINE_PROJECTS.at(-1).title, 'TG2Scout')
  assert.equal(neighboringProjects(PROJECT_LINE_PROJECTS.at(-1)).previous.title, 'HikariLM')
  PROJECT_LINE_PROJECTS.forEach((project, index) => {
    const neighbors = neighboringProjects(project)
    assert.equal(neighbors.previous, PROJECT_LINE_PROJECTS[index - 1] ?? null)
    assert.equal(neighbors.next, PROJECT_LINE_PROJECTS[index + 1] ?? null)
  })
  assert.deepEqual(neighboringProjects(null), { previous: null, next: null })
  assert.deepEqual(neighboringProjects({ title: 'Unknown' }), { previous: null, next: null })
})

test('train direction follows the destination position on the line, including nonadjacent map selections', () => {
  PROJECT_LINE_PROJECTS.forEach((origin, originIndex) => {
    PROJECT_LINE_PROJECTS.forEach((destination, destinationIndex) => {
      assert.equal(projectTravelDirection(origin, destination), destinationIndex < originIndex ? -1 : 1)
    })
  })
  for (const destination of PROJECT_LINE_PROJECTS) {
    assert.equal(projectTravelDirection(null, destination), 1)
  }
})
