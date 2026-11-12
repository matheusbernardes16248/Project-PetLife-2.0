// REMOVENDO WARNS: 
// Criamos um arquivo central de ícones (lucide.ts), esse arquivo estava puxando os ícones por um caminho 
// interno da biblioteca lucide ("lucide-react-native/dist/esm/icons/arrow-left.js"), o Expo avisou que esse 
// caminho não é oficial (WARN), para corrigir: trocar para o caminho público da biblioteca ('lucide-react-native'), 
// as outras páginas podem continuar importando de @/lib/lucide normalmente.

export {
  Activity,
  AlertCircle,
  ArrowLeft,
  Bell,
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Heart,
  House as Home,
  Hospital,
  Info,
  KeyRound,
  LogOut,
  MapPin,
  Pill,
  Plus,
  QrCode,
  Scissors,
  Search,
  Share2,
  SquarePen,
  Stethoscope,
  Syringe,
  Tag,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react-native';

/* 

COMO ESTAVA ANTERIORMENTE:

<reference path="../lucide-deep-icons.d.ts" />

Re-exporta só os ícones usados no app via caminhos diretos (com `.js` para o Metro).
Nomes de arquivo seguem o pacote lucide-react-native (ex.: AlertCircle → circle-alert).

export { default as Activity } from "lucide-react-native/dist/esm/icons/activity.js";
export { default as AlertCircle } from "lucide-react-native/dist/esm/icons/circle-alert.js";
export { default as ArrowLeft } from "lucide-react-native/dist/esm/icons/arrow-left.js";
export { default as Bell } from "lucide-react-native/dist/esm/icons/bell.js";
export { default as BookOpen } from "lucide-react-native/dist/esm/icons/book-open.js";
export { default as Calendar } from "lucide-react-native/dist/esm/icons/calendar.js";
export { default as Check } from "lucide-react-native/dist/esm/icons/check.js";
export { default as ChevronLeft } from "lucide-react-native/dist/esm/icons/chevron-left.js";
export { default as ChevronRight } from "lucide-react-native/dist/esm/icons/chevron-right.js";
export { default as FileText } from "lucide-react-native/dist/esm/icons/file-text.js";
export { default as Heart } from "lucide-react-native/dist/esm/icons/heart.js";
export { default as Home } from "lucide-react-native/dist/esm/icons/house.js";
export { default as Hospital } from "lucide-react-native/dist/esm/icons/hospital.js";
export { default as Info } from "lucide-react-native/dist/esm/icons/info.js";
export { default as MapPin } from "lucide-react-native/dist/esm/icons/map-pin.js";
export { default as Pill } from "lucide-react-native/dist/esm/icons/pill.js";
export { default as Plus } from "lucide-react-native/dist/esm/icons/plus.js";
export { default as QrCode } from "lucide-react-native/dist/esm/icons/qr-code.js";
export { default as Scissors } from "lucide-react-native/dist/esm/icons/scissors.js";
export { default as Search } from "lucide-react-native/dist/esm/icons/search.js";
export { default as Share2 } from "lucide-react-native/dist/esm/icons/share-2.js";
export { default as SquarePen } from "lucide-react-native/dist/esm/icons/square-pen.js";
export { default as Stethoscope } from "lucide-react-native/dist/esm/icons/stethoscope.js";
export { default as Syringe } from "lucide-react-native/dist/esm/icons/syringe.js";
export { default as Tag } from "lucide-react-native/dist/esm/icons/tag.js";
export { default as Trash2 } from "lucide-react-native/dist/esm/icons/trash-2.js";
export { default as Upload } from "lucide-react-native/dist/esm/icons/upload.js";
export { default as User } from "lucide-react-native/dist/esm/icons/user.js";
*/