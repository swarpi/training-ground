import { basicNavigation } from './basic-navigation.js'
import { basicEditing } from './basic-editing.js'
import { intermediate } from './intermediate.js'
import { advanced } from './advanced.js'
import { exam } from './exam.js'

export const GROUPS = [
  { id: 'basic-navigation', name: 'Basic Navigation', total: 6, level: 'basic' },
  { id: 'basic-editing',    name: 'Basic Editing',    total: 6, level: 'basic' },
  { id: 'intermediate',     name: 'Intermediate',     total: 6, level: 'intermediate' },
  { id: 'advanced',         name: 'Advanced',         total: 5, level: 'advanced' },
  { id: 'exam',             name: 'Exam',             total: 3, level: 'exam' },
]

export const CHALLENGES_BY_GROUP = {
  'basic-navigation': basicNavigation,
  'basic-editing':    basicEditing,
  'intermediate':     intermediate,
  'advanced':         advanced,
  'exam':             exam,
}

export function getChallengeById(id) {
  for (const challenges of Object.values(CHALLENGES_BY_GROUP)) {
    const found = challenges.find(c => c.id === id)
    if (found) return found
  }
  return null
}
