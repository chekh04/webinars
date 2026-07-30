import type { FC, SVGProps } from "react";
import Agricultural from "@/assets/icons/sectors/agricultural.svg";
import Agriculture from "@/assets/icons/sectors/agriculture.svg";
import Apparel from "@/assets/icons/sectors/apparel.svg";
import BeautyPersonalCare from "@/assets/icons/sectors/beauty-personal-care.svg";
import Chemicals from "@/assets/icons/sectors/chemicals.svg";
import Construction from "@/assets/icons/sectors/construction.svg";
import ConsumerElectronics from "@/assets/icons/sectors/consumer-electronics.svg";
import ElectricalEquipmentSupplies from "@/assets/icons/sectors/electrical-equipment-supplies.svg";
import Energy from "@/assets/icons/sectors/energy.svg";
import FabricationServices from "@/assets/icons/sectors/fabrication-services.svg";
import FashionAccessories from "@/assets/icons/sectors/fashion-accessories.svg";
import FoodBeverage from "@/assets/icons/sectors/food-beverage.svg";
import Furniture from "@/assets/icons/sectors/furniture.svg";
import GiftsCrafts from "@/assets/icons/sectors/gifts-crafts.svg";
import HealthMedical from "@/assets/icons/sectors/health-medical.svg";
import HomeAppliance from "@/assets/icons/sectors/home-appliance.svg";
import HomeGarden from "@/assets/icons/sectors/home-garden.svg";
import LightsLighting from "@/assets/icons/sectors/lights-lighting.svg";
import LuggageBagsCases from "@/assets/icons/sectors/luggage-bags-cases.svg";
import Machinery from "@/assets/icons/sectors/machinery.svg";
import MineralsMetallurgy from "@/assets/icons/sectors/minerals-metallurgy.svg";
import OfficeSchoolSupplies from "@/assets/icons/sectors/office-school-supplies.svg";
import PackagingPrinting from "@/assets/icons/sectors/packaging-printing.svg";
import ReductionRecyclingProducts from "@/assets/icons/sectors/reduction-recycling-products.svg";
import RubberPlastics from "@/assets/icons/sectors/rubber-plastics.svg";
import SecurityProtection from "@/assets/icons/sectors/security-protection.svg";
import ServiceEquipment from "@/assets/icons/sectors/service-equipment.svg";
import ShoesAccessories from "@/assets/icons/sectors/shoes-accessories.svg";
import SportsEntertainment from "@/assets/icons/sectors/sports-entertainment.svg";
import TextileLeatherProducts from "@/assets/icons/sectors/textile-leather-products.svg";
import ToolsHardware from "@/assets/icons/sectors/tools-hardware.svg";
import ToysHobbies from "@/assets/icons/sectors/toys-hobbies.svg";
import VehiclesAccessories from "@/assets/icons/sectors/vehicles-accessories.svg";
import WatchesJewerly from "@/assets/icons/sectors/watches-jewerly.svg";

type IconComponent = FC<SVGProps<SVGSVGElement>>;

export const SECTOR_ICONS: Record<string, IconComponent> = {
  "agricultural": Agricultural,
  "agriculture": Agriculture,
  "apparel": Apparel,
  "beauty-personal-care": BeautyPersonalCare,
  "chemicals": Chemicals,
  "construction": Construction,
  "consumer-electronics": ConsumerElectronics,
  "electrical-equipment-supplies": ElectricalEquipmentSupplies,
  "energy": Energy,
  "fabrication-services": FabricationServices,
  "fashion-accessories": FashionAccessories,
  "food-beverage": FoodBeverage,
  "furniture": Furniture,
  "gifts-crafts": GiftsCrafts,
  "health-medical": HealthMedical,
  "home-appliance": HomeAppliance,
  "home-garden": HomeGarden,
  "lights-lighting": LightsLighting,
  "luggage-bags-cases": LuggageBagsCases,
  "machinery": Machinery,
  "minerals-metallurgy": MineralsMetallurgy,
  "office-school-supplies": OfficeSchoolSupplies,
  "packaging-printing": PackagingPrinting,
  "reduction-recycling-products": ReductionRecyclingProducts,
  "rubber-plastics": RubberPlastics,
  "security-protection": SecurityProtection,
  "service-equipment": ServiceEquipment,
  "shoes-accessories": ShoesAccessories,
  "sports-entertainment": SportsEntertainment,
  "textile-leather-products": TextileLeatherProducts,
  "tools-hardware": ToolsHardware,
  "toys-hobbies": ToysHobbies,
  "vehicles-accessories": VehiclesAccessories,
  "watches-jewerly": WatchesJewerly,
};
