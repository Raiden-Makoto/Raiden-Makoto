import assert from 'node:assert/strict'
import test from 'node:test'
import { projects } from '../src/data/projects.js'
import { PROJECT_LINE_PROJECTS, neighboringProjects, projectTravelDirection } from '../src/utils/projectLine.js'

test('Previous and Next follow the map order and stop at the ends of the line', () => {
  assert.ok(PROJECT_LINE_PROJECTS.length > 0)
  assert.equal(PROJECT_LINE_PROJECTS.length, projects.length)
  assert.deepEqual(
    new Set(PROJECT_LINE_PROJECTS.map((project) => project.title)),
    new Set(projects.map((project) => project.title)),
  )
  for (let i = 1; i < PROJECT_LINE_PROJECTS.length; i++) {
    const previousDate = PROJECT_LINE_PROJECTS[i - 1].releaseDate || ''
    const currentDate = PROJECT_LINE_PROJECTS[i].releaseDate || ''
    assert.ok(previousDate.localeCompare(currentDate) <= 0)
  }
  assert.equal(neighboringProjects(PROJECT_LINE_PROJECTS[0]).previous, null)
  assert.equal(neighboringProjects(PROJECT_LINE_PROJECTS.at(-1)).next, null)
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
