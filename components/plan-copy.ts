import type { Locale } from '../content'

export const planCopy = {
  en: {
    heading: 'App plans',
    intro: 'The app is in development. The first adventures will be free with unlimited replays.',
    show: 'View Android plans for Brazil',
    hide: 'Hide Android plans for Brazil',
    market: 'Android in Brazil',
    monthly: 'per family, per month',
    unlimited: 'No time limit',
    free: 'Free',
    start: [
      'Adopt a little dinosaur and make a home in the Magic Nest.',
      'Replay a selection of 3D adventures.',
      'Sample voice recognition, listening, speaking, reading and grammar.',
      'Try an augmented reality (AR) demo.',
      'No card or account required. No automatic subscription.',
    ],
    course: [
      'Everything in the free plan and the full catalog of available 3D adventures.',
      'Practice listening, speaking, reading and grammar through play.',
      'Tap or use optional voice recognition.',
      'Play in 3D without a camera. The AR demo is still included.',
    ],
    premium: [
      'Everything in the 3D plan plus all available AR adventures on compatible devices.',
      'See progress by skill in the Parent Hub.',
      'Get personalized ideas for family play away from the screen.',
      'Look back at what your child practiced with a weekly summary.',
    ],
    difference: 'Premium adds',
    extra: 'to the monthly 3D price for full AR and a Parent Hub summary of what your child practiced.',
    profiles:
      'Both paid plans include up to three child profiles per installation at no extra cost. Play side by side on one device with Together.',
    shared:
      'Every plan includes parental controls, privacy, accessibility and help. AR requires a compatible device. The camera is always optional.',
    ending:
      'If paid access ends, you keep your dinosaur, nest, progress and free adventures. Switching from Premium to 3D keeps the full 3D course.',
  },
  'pt-BR': {
    heading: 'Planos do aplicativo',
    intro:
      'O app está em desenvolvimento. As primeiras aventuras serão grátis, com repetições ilimitadas.',
    show: 'Ver planos para Android no Brasil',
    hide: 'Ocultar planos para Android no Brasil',
    market: 'Android no Brasil',
    monthly: 'por família, por mês',
    unlimited: 'Sem prazo de expiração',
    free: 'Gratuito',
    start: [
      'Adote o dinossaurinho e prepare o Magic Nest.',
      'Repita a seleção inicial de aventuras em 3D.',
      'Experimente o reconhecimento de voz e atividades de escuta, fala, leitura e gramática.',
      'Conheça a demonstração de realidade aumentada (RA).',
      'Sem cartão, cadastro obrigatório ou assinatura automática.',
    ],
    course: [
      'Tudo do plano gratuito e o catálogo completo de aventuras disponíveis em 3D.',
      'Escuta, fala, leitura e gramática durante a brincadeira.',
      'Toque na tela ou use o reconhecimento de voz opcional.',
      'Brinque em 3D sem câmera. A demonstração de RA continua incluída.',
    ],
    premium: [
      'Tudo do 3D e todas as aventuras disponíveis em RA nos aparelhos compatíveis.',
      'Acompanhe a evolução por habilidade no Parent Hub.',
      'Receba sugestões personalizadas para brincar em família fora da tela.',
      'Veja o que a criança praticou no resumo semanal.',
    ],
    difference: 'O Premium custa',
    extra:
      'a mais por mês que o 3D e inclui RA completa e o resumo do que a criança praticou, no Parent Hub.',
    profiles:
      'Os dois planos pagos incluem até três perfis infantis por instalação, sem cobrança por perfil. Com o Together, vocês brincam em dupla no mesmo aparelho.',
    shared:
      'Todos os planos incluem controles parentais, privacidade, acessibilidade e ajuda. A RA requer um aparelho compatível. A câmera é sempre opcional.',
    ending:
      'Se o acesso pago terminar, vocês mantêm o filhote, o ninho, o progresso e as aventuras gratuitas. Ao passar do Premium para o 3D, mantêm o curso em 3D.',
  },
  es: {
    heading: 'Planes de la aplicación',
    intro:
      'La app está en desarrollo. Las primeras aventuras serán gratis y podrán repetirlas sin límite.',
    show: 'Ver planes para Android en Brasil',
    hide: 'Ocultar planes para Android en Brasil',
    market: 'Android en Brasil',
    monthly: 'por familia, al mes',
    unlimited: 'Sin límite de tiempo',
    free: 'Gratis',
    start: [
      'Adopta un dinosaurio y prepara el Magic Nest.',
      'Repite la selección inicial de aventuras en 3D.',
      'Prueba el reconocimiento de voz y actividades de escucha, conversación, lectura y gramática.',
      'Explora una demostración de realidad aumentada (RA).',
      'Sin tarjeta, registro obligatorio ni suscripción automática.',
    ],
    course: [
      'Todo lo del plan gratuito y el catálogo completo de aventuras disponibles en 3D.',
      'Comprensión oral, expresión oral, lectura y gramática a través del juego.',
      'Toca la pantalla o usa el reconocimiento de voz opcional.',
      'Juega en 3D sin cámara. Se incluye la demostración de RA.',
    ],
    premium: [
      'Todo lo del plan 3D y todas las aventuras disponibles en RA en dispositivos compatibles.',
      'Sigue el progreso por habilidad en el Parent Hub.',
      'Recibe sugerencias personalizadas para jugar en familia fuera de la pantalla.',
      'Descubre lo que practicó tu hijo en el resumen semanal.',
    ],
    difference: 'El plan Premium cuesta',
    extra:
      'más al mes que el plan 3D e incluye RA completa y el resumen de lo que practicó tu peque, en el Parent Hub.',
    profiles:
      'Los dos planes de pago incluyen hasta tres perfiles infantiles por instalación, sin cargos por perfil. Con Together pueden jugar en pareja en el mismo dispositivo.',
    shared:
      'Todos los planes incluyen controles parentales, privacidad, accesibilidad y ayuda. La RA requiere un dispositivo compatible. La cámara siempre es opcional.',
    ending:
      'Al terminar el acceso de pago, se conservan el dinosaurio, el nido, el progreso y las aventuras gratuitas. Al pasar de Premium a 3D, se mantiene el curso en 3D.',
  },
} satisfies Record<Locale, Record<string, string | string[]>>
