import { armors } from './armors/index.js'

// Re-export modular armor dispatcher so all 27 Phase 1 agents work independently in src/armors/.
export function buildMcuArmor(index, bones, kit) {
  const armor = armors[index] || armors[0]
  return armor.build(bones, kit)
}

export { armors }
export * from './armors/helpers.js'
