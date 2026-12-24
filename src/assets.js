// Expanded Asset Manifest (~75%+ core pack coverage) & Randomized Audio Engine
(function (ns) {
const PC = 'assets/base/Pixel Crawler - Free Pack';
const NA = 'assets/complementos/NinjaAdventure-main';
const KE_EMOTE = 'assets/complementos/kenney-vfx/Emote Pack/Pixel/Style 1';
const KE_EXP = 'assets/complementos/kenney-vfx/Explosion Pack/Ground explosion';
const KE_PART = 'assets/complementos/kenney-vfx/Particle Pack/PNG (Transparent)';
const KE_RPG_AUD = 'assets/complementos/kenney-audio/RPG Audio/Audio';
const KE_IMP_AUD = 'assets/complementos/kenney-audio/Impact Sounds/Audio';
const KE_UI_AUD = 'assets/complementos/kenney-ui-audio/kenney-ui-audio-master/addons/kenney_ui_audio';
const BR_SND = 'assets/base/brackeys_platformer_assets/sounds';

const IMAGE_PATHS = {
  // --- HERO Body_A FULL ANIMATIONS (39 sheets) ---
  heroIdleDown: `${PC}/Entities/Characters/Body_A/Animations/Idle_Base/Idle_Down-Sheet.png`,
  heroIdleSide: `${PC}/Entities/Characters/Body_A/Animations/Idle_Base/Idle_Side-Sheet.png`,
  heroIdleUp: `${PC}/Entities/Characters/Body_A/Animations/Idle_Base/Idle_Up-Sheet.png`,
  heroRunDown: `${PC}/Entities/Characters/Body_A/Animations/Run_Base/Run_Down-Sheet.png`,
  heroRunSide: `${PC}/Entities/Characters/Body_A/Animations/Run_Base/Run_Side-Sheet.png`,
  heroRunUp: `${PC}/Entities/Characters/Body_A/Animations/Run_Base/Run_Up-Sheet.png`,
  heroWalkDown: `${PC}/Entities/Characters/Body_A/Animations/Walk_Base/Walk_Down-Sheet.png`,
  heroWalkSide: `${PC}/Entities/Characters/Body_A/Animations/Walk_Base/Walk_Side-Sheet.png`,
  heroWalkUp: `${PC}/Entities/Characters/Body_A/Animations/Walk_Base/Walk_Up-Sheet.png`,
  heroSliceDown: `${PC}/Entities/Characters/Body_A/Animations/Slice_Base/Slice_Down-Sheet.png`,
  heroSliceSide: `${PC}/Entities/Characters/Body_A/Animations/Slice_Base/Slice_Side-Sheet.png`,
  heroSliceUp: `${PC}/Entities/Characters/Body_A/Animations/Slice_Base/Slice_Up-Sheet.png`,
  heroPierceDown: `${PC}/Entities/Characters/Body_A/Animations/Pierce_Base/Pierce_Down-Sheet.png`,
  heroPierceSide: `${PC}/Entities/Characters/Body_A/Animations/Pierce_Base/Pierce_Side-Sheet.png`,
  heroPierceUp: `${PC}/Entities/Characters/Body_A/Animations/Pierce_Base/Pierce_Top-Sheet.png`,
  heroCrushDown: `${PC}/Entities/Characters/Body_A/Animations/Crush_Base/Crush_Down-Sheet.png`,
  heroCrushSide: `${PC}/Entities/Characters/Body_A/Animations/Crush_Base/Crush_Side-Sheet.png`,
  heroCrushUp: `${PC}/Entities/Characters/Body_A/Animations/Crush_Base/Crush_Up-Sheet.png`,
  heroHitDown: `${PC}/Entities/Characters/Body_A/Animations/Hit_Base/Hit_Down-Sheet.png`,
  heroHitSide: `${PC}/Entities/Characters/Body_A/Animations/Hit_Base/Hit_Side-Sheet.png`,
  heroHitUp: `${PC}/Entities/Characters/Body_A/Animations/Hit_Base/Hit_Up-Sheet.png`,
  heroDeathDown: `${PC}/Entities/Characters/Body_A/Animations/Death_Base/Death_Down-Sheet.png`,
  heroDeathSide: `${PC}/Entities/Characters/Body_A/Animations/Death_Base/Death_Side-Sheet.png`,
  heroDeathUp: `${PC}/Entities/Characters/Body_A/Animations/Death_Base/Death_Up-Sheet.png`,
  heroCollectDown: `${PC}/Entities/Characters/Body_A/Animations/Collect_Base/Collect_Down-Sheet.png`,
  heroCollectSide: `${PC}/Entities/Characters/Body_A/Animations/Collect_Base/Collect_Side-Sheet.png`,
  heroCollectUp: `${PC}/Entities/Characters/Body_A/Animations/Collect_Base/Collect_Up-Sheet.png`,
  heroFishDown: `${PC}/Entities/Characters/Body_A/Animations/Fishing_Base/Fishing_Down-Sheet.png`,
  heroFishSide: `${PC}/Entities/Characters/Body_A/Animations/Fishing_Base/Fishing_Side-Sheet.png`,
  heroFishUp: `${PC}/Entities/Characters/Body_A/Animations/Fishing_Base/Fishing_Up-Sheet.png`,
  heroWaterDown: `${PC}/Entities/Characters/Body_A/Animations/Watering_Base/Watering_Down-Sheet.png`,
  heroWaterSide: `${PC}/Entities/Characters/Body_A/Animations/Watering_Base/Watering_Side-Sheet.png`,
  heroWaterUp: `${PC}/Entities/Characters/Body_A/Animations/Watering_Base/Watering_Up-Sheet.png`,
  heroCarryIdleDown: `${PC}/Entities/Characters/Body_A/Animations/Carry_Idle/Carry_Idle_Down-Sheet.png`,
  heroCarryIdleSide: `${PC}/Entities/Characters/Body_A/Animations/Carry_Idle/Carry_Idle_Side-Sheet.png`,
  heroCarryRunDown: `${PC}/Entities/Characters/Body_A/Animations/Carry_Run/Carry_Run_Down-Sheet.png`,
  heroCarryRunSide: `${PC}/Entities/Characters/Body_A/Animations/Carry_Run/Carry_Run_Side-Sheet.png`,

  // --- NPCs FULL (19 sheets) ---
  npcWizard: `${PC}/Entities/Npc's/Wizzard/Idle/Idle-Sheet.png`,
  npcWizardRun: `${PC}/Entities/Npc's/Wizzard/Run/Run-Sheet.png`,
  npcWizardDeath: `${PC}/Entities/Npc's/Wizzard/Death/Death-Sheet.png`,
  npcKnight: `${PC}/Entities/Npc's/Knight/Idle/Idle-Sheet.png`,
  npcKnightRun: `${PC}/Entities/Npc's/Knight/Run/Run-Sheet.png`,
  npcKnightDeath: `${PC}/Entities/Npc's/Knight/Death/Death-Sheet.png`,
  npcRogue: `${PC}/Entities/Npc's/Rogue/Idle/Idle-Sheet.png`,
  npcRogueRun: `${PC}/Entities/Npc's/Rogue/Run/Run-Sheet.png`,
  npcRogueDeath: `${PC}/Entities/Npc's/Rogue/Death/Death-Sheet.png`,
  npcPeasant: `${PC}/Entities/Npc's/Citizen_F/Peasant_A/Idle/Idle-Sheet.png`,
  npcPeasantWalk: `${PC}/Entities/Npc's/Citizen_F/Peasant_A/Walk/Walk-Sheet.png`,
  npcTavern: `${PC}/Entities/Npc's/Citizen_F/Tavern_A/Idle/Idle_Side-Sheet.png`,
  npcTavernHold: `${PC}/Entities/Npc's/Citizen_F/Tavern_A/Idle_Hold/Idle_Side-Sheet.png`,
  npcTavernWalk: `${PC}/Entities/Npc's/Citizen_F/Tavern_A/Walk/Walk_Side-Sheet.png`,
  npcTavernB: `${PC}/Entities/Npc's/Citizen_F/Tavern_B/Idle_Hold/Idle_Side-Sheet.png`,
  npcTavernBIdle: `${PC}/Entities/Npc's/Citizen_F/Tavern_B/Idle/Idle_Side-Sheet.png`,
  npcTavernBWalk: `${PC}/Entities/Npc's/Citizen_F/Tavern_B/Walk_Hold/Walk_Side-Sheet.png`,

  // --- MOBS FULL: Idle + Run + Death for all 8 (24 sheets) ---
  mobOrc: `${PC}/Entities/Mobs/Orc Crew/Orc/Idle/Idle-Sheet.png`,
  mobOrcRun: `${PC}/Entities/Mobs/Orc Crew/Orc/Run/Run-Sheet.png`,
  mobOrcDeath: `${PC}/Entities/Mobs/Orc Crew/Orc/Death/Death-Sheet.png`,
  mobOrcRogue: `${PC}/Entities/Mobs/Orc Crew/Orc - Rogue/Idle/Idle-Sheet.png`,
  mobOrcRogueRun: `${PC}/Entities/Mobs/Orc Crew/Orc - Rogue/Run/Run-Sheet.png`,
  mobOrcRogueDeath: `${PC}/Entities/Mobs/Orc Crew/Orc - Rogue/Death/Death-Sheet.png`,
  mobOrcWarrior: `${PC}/Entities/Mobs/Orc Crew/Orc - Warrior/Idle/Idle-Sheet.png`,
  mobOrcWarriorRun: `${PC}/Entities/Mobs/Orc Crew/Orc - Warrior/Run/Run-Sheet.png`,
  mobOrcWarriorDeath: `${PC}/Entities/Mobs/Orc Crew/Orc - Warrior/Death/Death-Sheet.png`,
  mobOrcShaman: `${PC}/Entities/Mobs/Orc Crew/Orc - Shaman/Idle/Idle-Sheet.png`,
  mobOrcShamanRun: `${PC}/Entities/Mobs/Orc Crew/Orc - Shaman/Run/Run-Sheet.png`,
  mobOrcShamanDeath: `${PC}/Entities/Mobs/Orc Crew/Orc - Shaman/Death/Death-Sheet.png`,
  mobSkeleton: `${PC}/Entities/Mobs/Skeleton Crew/Skeleton - Base/Idle/Idle-Sheet.png`,
  mobSkeletonRun: `${PC}/Entities/Mobs/Skeleton Crew/Skeleton - Base/Run/Run-Sheet.png`,
  mobSkeletonDeath: `${PC}/Entities/Mobs/Skeleton Crew/Skeleton - Base/Death/Death-Sheet.png`,
  mobSkeletonRogue: `${PC}/Entities/Mobs/Skeleton Crew/Skeleton - Rogue/Idle/Idle-Sheet.png`,
  mobSkeletonRogueRun: `${PC}/Entities/Mobs/Skeleton Crew/Skeleton - Rogue/Run/Run-Sheet.png`,
  mobSkeletonRogueDeath: `${PC}/Entities/Mobs/Skeleton Crew/Skeleton - Rogue/Death/Death-Sheet.png`,
  mobSkeletonWarrior: `${PC}/Entities/Mobs/Skeleton Crew/Skeleton - Warrior/Idle/Idle-Sheet.png`,
  mobSkeletonWarriorRun: `${PC}/Entities/Mobs/Skeleton Crew/Skeleton - Warrior/Run/Run-Sheet.png`,
  mobSkeletonWarriorDeath: `${PC}/Entities/Mobs/Skeleton Crew/Skeleton - Warrior/Death/Death-Sheet.png`,
  mobSkeletonMage: `${PC}/Entities/Mobs/Skeleton Crew/Skeleton - Mage/Idle/Idle-Sheet.png`,
  mobSkeletonMageRun: `${PC}/Entities/Mobs/Skeleton Crew/Skeleton - Mage/Run/Run-Sheet.png`,
  mobSkeletonMageDeath: `${PC}/Entities/Mobs/Skeleton Crew/Skeleton - Mage/Death/Death-Sheet.png`,

  // --- ENVIRONMENT, TILES, BUILDINGS, PROPS, WEAPONS (31 sheets) ---
  floors: `${PC}/Environment/Tilesets/Floors_Tiles.png`,
  walls: `${PC}/Environment/Tilesets/Wall_Tiles.png`,
  wallVariations: `${PC}/Environment/Tilesets/Wall_Variations.png`,
  dungeon: `${PC}/Environment/Tilesets/Dungeon_Tiles.png`,
  water: `${PC}/Environment/Tilesets/Water_tiles.png`,
  trees: `${PC}/Environment/Props/Static/Trees/Model_01/Size_03.png`,
  treesSmall: `${PC}/Environment/Props/Static/Trees/Model_01/Size_02.png`,
  treesBig: `${PC}/Environment/Props/Static/Trees/Model_01/Size_04.png`,
  trees2: `${PC}/Environment/Props/Static/Trees/Model_02/Size_03.png`,
  trees3: `${PC}/Environment/Props/Static/Trees/Model_03/Size_03.png`,
  rocks: `${PC}/Environment/Props/Static/Rocks.png`,
  dungeonProps: `${PC}/Environment/Props/Static/Dungeon_Props.png`,
  vegetation: `${PC}/Environment/Props/Static/Vegetation.png`,
  farm: `${PC}/Environment/Props/Static/Farm.png`,
  resources: `${PC}/Environment/Props/Static/Resources.png`,
  tools: `${PC}/Environment/Props/Static/Tools.png`,
  meat: `${PC}/Environment/Props/Static/Meat.png`,
  panStatic: `${PC}/Environment/Props/Static/Pan.png`,
  esoteric: `${PC}/Environment/Props/Static/Esoteric.png`,
  furniture: `${PC}/Environment/Props/Static/Furniture.png`,
  propShadows: `${PC}/Environment/Props/Static/Shadows.png`,
  panAnim: `${PC}/Environment/Props/Animated/Pan_01-Sheet.png`,
  buildingWalls: `${PC}/Environment/Structures/Buildings/Walls.png`,
  buildingRoofs: `${PC}/Environment/Structures/Buildings/Roofs.png`,
  buildingProps: `${PC}/Environment/Structures/Buildings/Props.png`,
  buildingShadows: `${PC}/Environment/Structures/Buildings/Shadows.png`,
  interiorProps: `${PC}/Environment/Structures/Buildings/Interior/Interior_Props_01.png`,
  interiorWalls: `${PC}/Environment/Structures/Buildings/Interior/Interior_Walls_01.png`,
  weaponWood: `${PC}/Weapons/Wood/Wood.png`,
  weaponBone: `${PC}/Weapons/Bone/Bone.png`,
  weaponHands: `${PC}/Weapons/Hands/Hands.png`,

  // --- STATIONS & UPGRADES (25 sheets) ---
  alchemy: `${PC}/Environment/Structures/Stations/Alchemy/Alchemy_Table_01-Sheet.png`,
  alchemy2: `${PC}/Environment/Structures/Stations/Alchemy/Alchemy_Table_02-Sheet.png`,
  alchemy3: `${PC}/Environment/Structures/Stations/Alchemy/Alchemy_Table_03-Sheet.png`,
  anvil: `${PC}/Environment/Structures/Stations/Anvil/Anvil.png`,
  anvilAnim1: `${PC}/Environment/Structures/Stations/Anvil/Anvil_01-Sheet.png`,
  anvilAnim2: `${PC}/Environment/Structures/Stations/Anvil/Anvil_02-Sheet.png`,
  anvilAnim3: `${PC}/Environment/Structures/Stations/Anvil/Anvil_03-Sheet.png`,
  bonfire: `${PC}/Environment/Structures/Stations/Bonfire/Bonfire_01-Sheet.png`,
  bonfire2: `${PC}/Environment/Structures/Stations/Bonfire/Bonfire_02-Sheet.png`,
  fireSheet: `${PC}/Environment/Structures/Stations/Bonfire/Fire_01-Sheet.png`,
  smokeSheet: `${PC}/Environment/Structures/Stations/Bonfire/Smoke-Sheet.png`,
  cooking: `${PC}/Environment/Structures/Stations/Cooking Station/Cooking Station.png`,
  grillSheet: `${PC}/Environment/Structures/Stations/Cooking Station/Grill/Grill_01-Sheet.png`,
  cookerSheet: `${PC}/Environment/Structures/Stations/Cooking Station/Cooker/Cooker_03-Sheet.png`,
  butcherySheet: `${PC}/Environment/Structures/Stations/Cooking Station/Butchery/Butchery_01-Sheet.png`,
  furnace: `${PC}/Environment/Structures/Stations/Furnace/Furnace.png`,
  furnaceIron1: `${PC}/Environment/Structures/Stations/Furnace/Iron_01-Sheet.png`,
  furnaceIron2: `${PC}/Environment/Structures/Stations/Furnace/Iron_02-Sheet.png`,
  furnaceStone1: `${PC}/Environment/Structures/Stations/Furnace/Stone_01-Sheet.png`,
  sawmill: `${PC}/Environment/Structures/Stations/Sawmill/Base.png`,
  sawmill1: `${PC}/Environment/Structures/Stations/Sawmill/Level_1.png`,
  sawmill2: `${PC}/Environment/Structures/Stations/Sawmill/Level_2-Sheet.png`,
  sawmill3: `${PC}/Environment/Structures/Stations/Sawmill/Level_3-Sheet.png`,
  workbench: `${PC}/Environment/Structures/Stations/Workbench/Workbench.png`,

  // --- 32ROGUES (8/9 files) ---
  items32: 'assets/base/32rogues/items.png',
  itemsSwaps32: 'assets/base/32rogues/items-palette-swaps.png',
  animals32: 'assets/base/32rogues/animals.png',
  monsters32: 'assets/base/32rogues/monsters.png',
  rogues32: 'assets/base/32rogues/rogues.png',
  tiles32: 'assets/base/32rogues/tiles.png',
  animTiles32: 'assets/base/32rogues/animated-tiles.png',
  autotiles32: 'assets/base/32rogues/autotiles.png',

  // --- NINJA ADVENTURE CC0 (~50+ files) ---
  heart: `${NA}/content/ui/heart.png`,
  heart2: `${NA}/content/ui/heart_2.png`,
  heart3: `${NA}/content/ui/heart_3.png`,
  lifeBar: `${NA}/system/ui/life_bar/life_bar.png`,
  lifeBarBg: `${NA}/system/ui/life_bar/life_bar_bg.png`,
  naNinePanel: `${NA}/theme/theme_1/nine_path_panel.png`,
  naNineBg: `${NA}/theme/theme_1/nine_path_bg.png`,
  naBtnNorm: `${NA}/theme/theme_1/button_normal.png`,
  naBtnHover: `${NA}/theme/theme_1/button_hover.png`,
  naBtnPress: `${NA}/theme/theme_1/button_pressed.png`,
  naBtnDis: `${NA}/theme/theme_1/button_disabled.png`,
  naNine2: `${NA}/theme/nine_path_2.png`,
  naNine3: `${NA}/theme/nine_path_3.png`,
  naNine4: `${NA}/theme/nine_path_4.png`,
  naNine5: `${NA}/theme/nine_path_5.png`,
  naNine6: `${NA}/theme/nine_path_6.png`,
  naChecked: `${NA}/theme/theme_1/checked.png`,
  naUnchecked: `${NA}/theme/theme_1/unchecked.png`,
  naShadow: `${NA}/content/character/Shadow.png`,
  naNinjaBlue: `${NA}/content/character/ninja_blue/sprite.png`,
  naSamuraiBlue: `${NA}/content/character/samurai_blue/sprite.png`,
  naSamuraiGreen: `${NA}/content/character/samurai_green/samurai_green.png`,
  naPig: `${NA}/content/character/pig/pig.png`,
  crate: `${NA}/content/destroyable/crate.png`,
  pot: `${NA}/content/destroyable/pot.png`,
  grassCut: `${NA}/content/destroyable/grass.png`,
  partGrass: `${NA}/content/particle/particle_grass.png`,
  partLeafPink: `${NA}/content/particle/particle_leaf_pink.png`,
  partPot: `${NA}/content/particle/particle_pot.png`,
  partRock: `${NA}/content/particle/particle_rock.png`,
  partWood: `${NA}/content/particle/particle_wood.png`,
  naWepAxe: `${NA}/content/weapon/axe/sprite.png`,
  naWepSword: `${NA}/content/weapon/big_sword/sprite.png`,
  naWepBone: `${NA}/content/weapon/bone/sprite.png`,
  naWepBook: `${NA}/content/weapon/book/sprite.png`,
  naWepClub: `${NA}/content/weapon/club/sprite.png`,
  naWepAxeHand: `${NA}/content/weapon/axe/in_hand.png`,
  naWepSwordHand: `${NA}/content/weapon/big_sword/in_hand.png`,
  naWepBookHand: `${NA}/content/weapon/book/in_hand.png`,
  naTileFloor: `${NA}/content/map/tileset_floor.png`,
  naTileIntFloor: `${NA}/content/map/tileset_interior_floor.png`,
  naTileWall: `${NA}/content/map/tileset_wall_simple.png`,
  naTileAnim: `${NA}/content/map/tileset_animated.png`,
  fxCloud: `${NA}/system/environment/fx/cloud.png`,
  fxFog: `${NA}/system/environment/fx/fog.png`,
  fxLeaf: `${NA}/system/environment/fx/leaf.png`,
  fxRain: `${NA}/system/environment/fx/rain.png`,
  fxRainFloor: `${NA}/system/environment/fx/rain_on_floor.png`,
  fxRaylightSm: `${NA}/system/environment/fx/raylight.png`,
  fxRaylight: `${NA}/system/environment/fx/raylight_big.png`,
  fxSnow: `${NA}/system/environment/fx/snow.png`,

  // --- KENNEY UI / EMOTES / VFX ---
  keBorder: 'assets/complementos/kenney-ui/Fantasy UI Borders/Border/panel-border-000.png',
  kePanel: 'assets/complementos/kenney-ui/Fantasy UI Borders/Panel/panel-000.png',
  keCursor: 'assets/complementos/kenney-ui/Cursor Pixel Pack/Tiles/tile_0015.png',
  keBtnTile: 'assets/complementos/kenney-ui/UI Pack - Pixel Adventure/Tiles/Large tiles/Thick outline/tile_0000.png',
  keKeyE: 'assets/complementos/kenney-ui/Input Prompts Pixel/Tiles/tile_0086.png',
  emoteExclamation: `${KE_EMOTE}/emote_exclamation.png`,
  emoteQuestion: `${KE_EMOTE}/emote_question.png`,
  emoteIdea: `${KE_EMOTE}/emote_idea.png`,
  emoteStar: `${KE_EMOTE}/emote_star.png`,
  emoteHeart: `${KE_EMOTE}/emote_heart.png`,
  emoteCash: `${KE_EMOTE}/emote_cash.png`,
  emoteHappy: `${KE_EMOTE}/emote_faceHappy.png`,
  emoteAnger: `${KE_EMOTE}/emote_anger.png`,

  // Explosion 0..8
  exp0: `${KE_EXP}/groundExplosion00.png`,
  exp1: `${KE_EXP}/groundExplosion01.png`,
  exp2: `${KE_EXP}/groundExplosion02.png`,
  exp3: `${KE_EXP}/groundExplosion03.png`,
  exp4: `${KE_EXP}/groundExplosion04.png`,
  exp5: `${KE_EXP}/groundExplosion05.png`,
  exp6: `${KE_EXP}/groundExplosion06.png`,
  exp7: `${KE_EXP}/groundExplosion07.png`,
  exp8: `${KE_EXP}/groundExplosion08.png`,

  // Animated Particle sequences
  slash0: `${KE_PART}/slash_01.png`,
  slash1: `${KE_PART}/slash_02.png`,
  slash2: `${KE_PART}/slash_03.png`,
  slash3: `${KE_PART}/slash_04.png`,
  flame0: `${KE_PART}/flame_01.png`,
  flame1: `${KE_PART}/flame_02.png`,
  flame2: `${KE_PART}/flame_03.png`,
  flame3: `${KE_PART}/flame_04.png`,
  flame4: `${KE_PART}/flame_05.png`,
  magic0: `${KE_PART}/magic_01.png`,
  magic1: `${KE_PART}/magic_02.png`,
  magic2: `${KE_PART}/magic_03.png`,
  magic3: `${KE_PART}/magic_04.png`,
  magic4: `${KE_PART}/magic_05.png`,
  star0: `${KE_PART}/star_04.png`,
  star1: `${KE_PART}/star_06.png`,
  star2: `${KE_PART}/star_08.png`,
  smoke0: `${KE_PART}/smoke_01.png`,
  smoke1: `${KE_PART}/smoke_04.png`,
  smoke2: `${KE_PART}/smoke_07.png`,
  shieldCircle: `${KE_PART}/circle_03.png`,
};

// Audio Pools (supports single path or array of random variations!)
const AUDIO_PATHS = {
  bgmVillage: `${NA}/audio/music/theme_plain.ogg`,
  bgmTavern: `${NA}/audio/music/theme_dream.ogg`,
  bgmForest: `${NA}/audio/music/theme_lost_village.ogg`,
  bgmDungeon: `${NA}/audio/music/theme_swamp.ogg`,
  bgmBoss: 'assets/base/brackeys_platformer_assets/music/time_for_adventure.mp3',

  click: [`${KE_UI_AUD}/click1.wav`, `${KE_UI_AUD}/click2.wav`, `${KE_UI_AUD}/click3.wav`, `${KE_UI_AUD}/click4.wav`, `${KE_UI_AUD}/click5.wav`],
  hover: [`${KE_UI_AUD}/rollover1.wav`, `${KE_UI_AUD}/rollover2.wav`, `${KE_UI_AUD}/rollover3.wav`],
  switchUi: [`${KE_UI_AUD}/switch1.wav`, `${KE_UI_AUD}/switch2.wav`, `${KE_UI_AUD}/switch3.wav`],

  coin: `${BR_SND}/coin.wav`,
  powerUp: `${BR_SND}/power_up.wav`,
  hurt: `${BR_SND}/hurt.wav`,
  explosion: `${BR_SND}/explosion.wav`,
  jump: `${BR_SND}/jump.wav`,
  tap: `${BR_SND}/tap.wav`,

  book: [`${KE_RPG_AUD}/bookFlip1.ogg`, `${KE_RPG_AUD}/bookFlip2.ogg`, `${KE_RPG_AUD}/bookFlip3.ogg`],
  bookOpen: `${KE_RPG_AUD}/bookOpen.ogg`,
  door: [`${KE_RPG_AUD}/doorOpen_1.ogg`, `${KE_RPG_AUD}/doorOpen_2.ogg`],
  sword: [`${KE_RPG_AUD}/drawKnife1.ogg`, `${KE_RPG_AUD}/drawKnife2.ogg`, `${KE_RPG_AUD}/drawKnife3.ogg`],
  chop: `${KE_RPG_AUD}/chop.ogg`,
  creak: [`${KE_RPG_AUD}/creak1.ogg`, `${KE_RPG_AUD}/creak2.ogg`],
  stepGrass: [`${KE_IMP_AUD}/footstep_grass_000.ogg`, `${KE_IMP_AUD}/footstep_grass_001.ogg`, `${KE_IMP_AUD}/footstep_grass_002.ogg`, `${KE_IMP_AUD}/footstep_grass_003.ogg`],
  stepWood: [`${KE_IMP_AUD}/footstep_wood_000.ogg`, `${KE_IMP_AUD}/footstep_wood_001.ogg`, `${KE_IMP_AUD}/footstep_wood_002.ogg`, `${KE_IMP_AUD}/footstep_wood_003.ogg`],
  metalHit: [`${KE_IMP_AUD}/impactMetal_heavy_000.ogg`, `${KE_IMP_AUD}/impactMetal_heavy_001.ogg`, `${KE_IMP_AUD}/impactMetal_heavy_002.ogg`],
  glassHit: [`${KE_IMP_AUD}/impactGlass_medium_000.ogg`, `${KE_IMP_AUD}/impactGlass_medium_001.ogg`, `${KE_IMP_AUD}/impactGlass_medium_002.ogg`],
};

function loadAllImages() {
  const images = {};
  const entries = Object.entries(IMAGE_PATHS);
  return Promise.all(
    entries.map(
      ([key, src]) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => { images[key] = img; resolve(); };
          img.onerror = () => { console.warn('Falha ao carregar imagem:', src); images[key] = null; resolve(); };
          img.src = src;
        })
    )
  ).then(() => images);
}

class AudioEngine {
  constructor() {
    this.enabled = true;
    this.bgm = null;
    this.currentBgmKey = null;
    this.lastStepAt = 0;
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (!flag && this.bgm) this.bgm.pause();
    else if (flag && this.bgm) this.bgm.play().catch(() => {});
  }

  playSfx(key, volume = 0.5) {
    if (!this.enabled || !AUDIO_PATHS[key]) return;
    const entry = AUDIO_PATHS[key];
    const src = Array.isArray(entry) ? entry[Math.floor(Math.random() * entry.length)] : entry;
    try {
      const audio = new Audio(src);
      audio.volume = volume;
      audio.play().catch(() => {});
    } catch {}
  }

  playFootstep(zoneId) {
    const now = performance.now();
    if (now - this.lastStepAt < 290) return;
    this.lastStepAt = now;
    const key = zoneId === 'tavern' ? 'stepWood' : 'stepGrass';
    this.playSfx(key, 0.2);
  }

  playBgm(key, volume = 0.23) {
    if (this.currentBgmKey === key) return;
    this.currentBgmKey = key;
    if (this.bgm) { this.bgm.pause(); this.bgm = null; }
    if (!AUDIO_PATHS[key]) return;
    try {
      const music = new Audio(AUDIO_PATHS[key]);
      music.loop = true;
      music.volume = volume;
      this.bgm = music;
      if (this.enabled) music.play().catch(() => {});
    } catch {}
  }
}

ns.IMAGE_PATHS = IMAGE_PATHS;
ns.AUDIO_PATHS = AUDIO_PATHS;
ns.loadAllImages = loadAllImages;
ns.AudioEngine = AudioEngine;
})(globalThis.Arithmos = globalThis.Arithmos || {});
