import universityErpImg from '../assets/images/project_university_erp_1790235592889.jpg';
import clothingShopImg from '../assets/images/project_clothing_shop_1790235618598.jpg';
import perfumeAiImg from '../assets/images/project_perfume_ai_1790235633422.jpg';
import signLanguageImg from '../assets/images/project_sign_language_1790235646146.jpg';
import novaAiImg from '../assets/images/project_nova_ai_1792417125663.jpg';
import diagnosticCenterImg from '../assets/images/project_diagnostic_center_1792417141912.jpg';

const PROJECT_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/project_university_erp_1790235592889.jpg': universityErpImg,
  '/src/assets/images/project_clothing_shop_1790235618598.jpg': clothingShopImg,
  '/src/assets/images/project_perfume_ai_1790235633422.jpg': perfumeAiImg,
  '/src/assets/images/project_sign_language_1790235646146.jpg': signLanguageImg,
  '/src/assets/images/project_nova_ai_1792417125663.jpg': novaAiImg,
  '/src/assets/images/project_diagnostic_center_1792417141912.jpg': diagnosticCenterImg,
};

export function resolveProjectImage(imagePath?: string): string {
  if (!imagePath) return '';
  return PROJECT_IMAGE_MAP[imagePath] || imagePath;
}
