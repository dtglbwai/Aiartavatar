export type RoomType =
  | 'kitchen'
  | 'living_room'
  | 'master_bedroom'
  | 'luxury_bath'
  | 'walkin_closet'
  | 'commercial_office'
  | 'sunroom_patio'
  | 'modern_villa';

export type DesignStyle =
  | 'modern_minimalist'
  | 'japandi'
  | 'scandinavian'
  | 'transitional_luxury'
  | 'industrial_loft'
  | 'french_contemporary'
  | 'high_tech_glass';

export type LightingAtmosphere =
  | 'morning_sun'
  | 'golden_hour'
  | 'moody_night'
  | 'overcast_soft'
  | 'architectural_studio';

export type DoorSystemType =
  | 'hydraulic_sliding'
  | 'lift_slide'
  | 'bifold_accordion'
  | 'french_casement'
  | 'sensor_automatic'
  | 'panic_emergency'
  | 'hurricane_impact';

export type WindowSystemType =
  | 'tilt_turn_casement'
  | 'awning_hopper'
  | 'sash_hung'
  | 'panoramic_fixed'
  | 'geometric_arched'
  | 'smart_pdlc_glass';

export type ProfileMaterial =
  | 'aluminum_6063_t6'
  | 'heavy_upvc'
  | 'thermal_broken_steel'
  | 'bronze_clad';

export type ProfileFinish =
  | 'matte_black_anodized'
  | 'champagne_bronze'
  | 'brushed_gunmetal'
  | 'walnut_woodgrain'
  | 'pure_white_ral9016'
  | 'sand_gold';

export type GlassSpecification =
  | 'dual_low_e'
  | 'triple_pane_argon'
  | 'hurricane_laminated'
  | 'smart_pdlc_switchable'
  | 'fluted_reeded'
  | 'tinted_grey';

export type CabinetryCategory =
  | 'kitchen_island'
  | 'floor_to_ceiling_pantry'
  | 'walk_in_wardrobe'
  | 'floating_vanity'
  | 'mudroom_entryway'
  | 'fluted_display';

export type CabinetMaterial =
  | 'birch_plywood_pet'
  | 'acrylic_ultra_gloss'
  | 'natural_walnut_veneer'
  | 'black_aluminum_reeded'
  | 'white_oak_fluted';

export type CountertopMaterial =
  | 'calacatta_gold_quartz'
  | 'nero_marquina_porcelain'
  | 'statuary_white_sintered'
  | 'brushed_stainless_steel'
  | 'solid_walnut_butcherblock';

export type HardwareBrand =
  | 'blum_tandembox'
  | 'hettich_sensys'
  | 'grass_tiomos'
  | 'salice_futura';

export interface BOMItem {
  id: string;
  itemCode: string;
  category: 'Doors' | 'Windows' | 'Cabinetry' | 'Hardware' | 'Smart Systems';
  name: string;
  description: string;
  dimensions: { width: number; height: number; depth?: number }; // in mm or inches
  material: string;
  finish: string;
  glass?: string;
  hardware: string;
  quantity: number;
  unitFactoryPriceUSD: number;
  traditionalRetailPriceUSD: number;
  weightKg: number;
  volumeCBM: number;
  hsCode: string;
  leadTimeDays: number;
  customNotes?: string;
}

export interface ContainerShippingRate {
  type: 'lcl' | '20ft_fcl' | '40ft_hq';
  name: string;
  capacityCBM: number;
  maxWeightKg: number;
  oceanFreightUSD: number;
  customsDutyRate: number; // e.g. 0.035 for 3.5%
  portHandlingUSD: number;
  localTruckingUSD: number;
  craneOffloadUSD: number;
  estimatedTransitDays: number;
}

export interface ProjectSpec {
  id: string;
  projectName: string;
  clientName: string;
  jobsiteAddress: string;
  country: string;
  zipCode: string;
  buildingCodes: string[]; // e.g. ['Title 24 (California)', 'Miami-Dade NOA Hurricane', 'ADA Compliant', 'STC 42+ Soundproof']
  status: 'draft' | 'engineering_review' | 'factory_production' | 'qc_passed' | 'in_transit' | 'delivered';
  targetInstallDate: string;
  totalBudgetUSD: number;
  notes: string;
  cadDrawings: Array<{ name: string; size: string; uploadDate: string; status: 'Approved' | 'Pending Review' }>;
}

export interface AIDesignPreset {
  id: string;
  title: string;
  roomType: RoomType;
  style: DesignStyle;
  atmosphere: LightingAtmosphere;
  description: string;
  prompt: string;
  previewUrl: string;
  estimatedCost: number;
  suggestedProducts: string[];
}
