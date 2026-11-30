import { getAllStates, getLGAsByState } from 'ng-geo-data'

export const nigeriaStates = getAllStates()

export function getStateLGAs(stateCode: string): string[] {
  if (!stateCode) return []

  return getLGAsByState(stateCode).map((lga) => lga.name)
}