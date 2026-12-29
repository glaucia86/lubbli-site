import type { Locale } from '../content'

type Topic = [heading: string, first: string, second: string]
type Notice = {
  badge: string
  date: string
  children: string
  say: string
  index: string
  sections: Record<'play' | 'camera' | 'visits' | 'email' | 'hosting' | 'app' | 'rights', Topic>
  unmeasured: string
  closed: string
  open: string
  contact: string
  send: string
  petition: string
  law: string
}

export const notices: Record<Locale, Notice> = {
  'pt-BR': {
    badge: 'Guia para famílias',
    date: 'Atualizado em 28 de dezembro de 2026',
    children: 'Para ler com a criança',
    say: 'Pode brincar sem contar seu nome. A Tess fala e você pode repetir. O site não escuta você. Quer ver o dinossauro na mesa? Chame um adulto para abrir a câmera.',
    index: 'Nesta página',
    sections: {
      play: [
        'Brincar no site',
        'A aventura funciona sem cadastro. O site usa os toques e as escolhas para mostrar a próxima etapa. O progresso fica na memória da página e se perde ao recarregar. As falas da Tess são pré-gravadas. A brincadeira não pede acesso ao microfone.',
        'O site não cria perfis de crianças nem exibe anúncios. Os jogos do mapa não são medidos. O navegador pode guardar páginas no histórico, o idioma no endereço e arquivos em cache. Se você ligar a música ou silenciar a brincadeira, o navegador lembra dessa escolha neste dispositivo. A faixa e o ponto de reprodução ficam só na sessão da aba. Você pode apagar essas preferências ao limpar os dados do site.',
      ],
      camera: [
        'Câmera e realidade aumentada',
        'Dá para brincar em 3D sem câmera. Na realidade aumentada, o navegador ou o visualizador do aparelho usa a câmera e sensores para encontrar uma superfície. O site posiciona o personagem sem gravar ou enviar imagens do ambiente.',
        'Peça a um adulto para escolher um espaço seguro, longe de rostos e documentos. Para desligar a câmera, saia da realidade aumentada ou feche o visualizador. Pausar a música mantém a câmera ligada. Você pode revogar a permissão nos ajustes do aparelho ou do navegador.',
      ],
      visits: [
        'Medição de visitas',
        'Se você aceitar, o Google Analytics conta visitas nas páginas para adultos e os toques em botões como Jogar e Planos. Na página dos nossos anúncios, a Meta e o TikTok também sabem da visita e da inscrição. Esses serviços recebem o endereço IP, dados do navegador e identificadores guardados em cookies, e podem tratar tudo isso em outros países. Nenhum deles recebe seu e-mail.',
        'Os jogos do mapa nunca carregam esses serviços. Recusar não muda nada no site. A escolha vale por seis meses neste navegador, e você pode trocar aqui.',
      ],
      email: [
        'Aviso de lançamento',
        'A inscrição é opcional e só para adultos. Só ao enviar o formulário, seu navegador transmite os dados diretamente à Brevo. Com sua autorização, a Brevo usa seu e-mail, idioma, plataforma e país, se informado, para confirmar a inscrição e enviar um único aviso. Não inclua dados da criança.',
        'Você pode retirar sua autorização a qualquer momento. O prazo previsto para excluir os dados da lista é logo após o aviso ou seis meses depois da confirmação, o que ocorrer primeiro. Se o app não chegar nesse prazo, você poderá se inscrever de novo. Para cancelar o aviso, confirme o código enviado por e-mail. A Vercel processa o pedido com a Brevo. Por até 10 minutos, usamos identificadores protegidos na Upstash para validar o código e limitar tentativas. Para excluir seus dados, escreva para nós.',
      ],
      hosting: [
        'Hospedagem e serviços externos',
        'A Cloudflare entrega as páginas e trata o endereço IP de cada visita para entregar o conteúdo e proteger o site. A Cloudflare administra o prazo de guarda desses registros. A equipe do site não recebe uma lista dos IPs dos visitantes.',
        'Se você abrir um link externo, como o LinkedIn, o serviço de destino recebe a visita e aplica sua própria política. Consulte as informações de cada serviço para saber onde e por quanto tempo ele trata os dados.',
      ],
      app: [
        'E o aplicativo?',
        'Este aviso cobre o site. O app Android está em testes e terá um aviso próprio antes do lançamento. A aventura 07 do protótipo responde ao toque. A voz, com Jump! e Dance!, foi testada só com adultos, e o reconhecimento é local. O adulto autoriza câmera e microfone separadamente. O 3D por toque funciona sem ambos.',
        'No modo de mesa do app, um adulto autoriza a câmera. O ARCore do Google usa a câmera e sensores para localizar superfícies e coleta identificadores de conta ou aparelho, dados de uso, desempenho e diagnóstico.',
      ],
      rights: [
        'Seus direitos e contato',
        'A Lei Geral de Proteção de Dados (LGPD) exige que o melhor interesse da criança venha em primeiro lugar. Você pode perguntar se há dados seus ou da criança que representa, pedir acesso, correção e informações sobre compartilhamento, revogar o consentimento e solicitar a exclusão quando aplicável.',
        'Glaucia Lemos é a responsável pelo site. Escreva para hello@lubbli.com com o assunto “Privacidade” e diga o que precisa. Evite enviar fotos, documentos ou dados da criança. Guarde uma cópia do pedido. Se ele não for atendido, você pode recorrer à ANPD.',
      ],
    },
    unmeasured:
      'Hoje o site não mede visitas nem usa pixels de anúncios. Se isso mudar, este aviso muda antes e o site pede sua autorização.',
    closed: 'Em breve, você poderá pedir um aviso. Veja como vai funcionar.',
    open: 'A confirmação é feita pelo e-mail do adulto.',
    contact: 'Escrever para hello@lubbli.com',
    send: 'Pedir ajuda com meus dados',
    petition: 'Como recorrer à ANPD',
    law: 'Consultar a LGPD',
  },
  en: {
    badge: 'Family guide',
    date: 'Updated December 28, 2026',
    children: 'Read this together',
    say: 'You can play without telling us your name. Listen to Tess and repeat after her. The site can’t hear you. Want to see the dinosaur on your table? Ask a grown-up to open the camera.',
    index: 'On this page',
    sections: {
      play: [
        'Playing on the site',
        'You can play without an account. Taps and choices tell the page what to show next. Progress stays in memory and resets when you reload. The voices are prerecorded. The game never requests microphone access.',
        'The site does not build child profiles or display ads. The games on the map are not measured. Your browser may keep page history, a language setting in the URL and cached files. If you turn on the music or mute the game, your browser remembers that choice on this device. The track and playback position last only for the tab session. Clearing site data removes these preferences.',
      ],
      camera: [
        'Camera and augmented reality',
        'You can play in 3D without a camera. In augmented reality, your browser or device viewer uses the camera and sensors to find a surface. The site places the character without recording or uploading images of your surroundings.',
        'Ask an adult to choose a safe space away from faces and documents. Exit AR or close the viewer to turn off the camera. Pausing the music leaves the camera on. You can revoke permission in your device or browser settings.',
      ],
      visits: [
        'Visit measurement',
        'If you accept, Google Analytics counts visits to the pages for adults and taps on buttons such as Play and Plans. On the page our ads lead to, Meta and TikTok also learn about the visit and the signup. These services receive the IP address, browser details and identifiers stored in cookies, and may process them in other countries. None of them receives your email.',
        'The games on the map never load these services. Declining changes nothing on the site. Your choice lasts six months in this browser, and you can change it here.',
      ],
      email: [
        'Launch alert',
        'Signup is optional and for adults only. Your browser sends your details directly to Brevo only when you submit the form. With your permission, Brevo uses your email, language, platform and optional country to confirm your request and send one launch alert. Leave out your child’s details.',
        'You can withdraw consent at any time. We plan to remove signup details after the alert or six months after confirmation, whichever comes first. If the app isn’t out by then, you can sign up again. To cancel the alert, enter the code we send by email. Vercel processes the request with Brevo. We use protected identifiers in Upstash for up to 10 minutes to verify the code and limit attempts. To request data deletion, email us.',
      ],
      hosting: [
        'Hosting and external services',
        'Cloudflare delivers the site and processes the IP address of every visit to serve the content and protect the site. Cloudflare manages how long these records are kept. The site team does not receive a list of visitors’ IP addresses.',
        'If you follow an external link, such as LinkedIn, that service receives the visit and applies its own policy. Check each service for details on where it handles your data and for how long.',
      ],
      app: [
        'What about the app?',
        'This notice covers the website. The Android app is in testing and will have its own notice before launch. Adventure 07 of the prototype responds to taps. Voice, with Jump! and Dance!, has only been tested with adults and is recognized on the device. A grown-up chooses camera and microphone permissions separately. Touch works in 3D without either.',
        'Tabletop mode in the app asks an adult to allow camera access. Google’s ARCore uses the camera and sensors to find surfaces and collects account or device identifiers, usage, performance and diagnostic data.',
      ],
      rights: [
        'Your rights and contact',
        'Brazil’s General Data Protection Law (LGPD) puts children’s best interests first. For yourself or a child you represent, you can ask if data is held, request access or corrections, ask who receives it, withdraw consent and request deletion where applicable.',
        'Glaucia Lemos is responsible for the site. Email hello@lubbli.com with the subject “Privacy” and describe your request. Leave out photos, documents and your child’s details. Keep a copy. If your request goes unresolved, you can petition Brazil’s data protection authority (ANPD).',
      ],
    },
    unmeasured:
      'Today the site doesn’t measure visits or use ad pixels. If that changes, this notice changes first and the site asks for your permission.',
    closed: 'Launch alerts are coming soon. Here’s how they’ll work.',
    open: 'Confirmation goes to the adult’s email.',
    contact: 'Email hello@lubbli.com',
    send: 'Get help with my data',
    petition: 'How to petition the ANPD',
    law: 'Read the LGPD',
  },
  es: {
    badge: 'Guía para familias',
    date: 'Actualizado el 28 de diciembre de 2026',
    children: 'Para leer en familia',
    say: 'Puedes jugar sin decir tu nombre. Escucha a Tess y repite lo que dice. El sitio no te escucha. ¿Quieres ver al dinosaurio en tu mesa? Pide a un adulto que abra la cámara.',
    index: 'En esta página',
    sections: {
      play: [
        'Jugar en el sitio',
        'Puedes jugar sin crear una cuenta. El sitio usa los toques y las elecciones para mostrar el siguiente paso. El progreso queda en la memoria de la página y se pierde al recargar. La voz de Tess está pregrabada. El juego no solicita acceso al micrófono.',
        'El sitio no crea perfiles infantiles ni muestra publicidad. Los juegos del mapa no se miden. El navegador puede guardar el historial, el idioma en la dirección y archivos en caché. Si activas la música o silencias el juego, el navegador recuerda tu elección en este dispositivo. La canción y el punto de reproducción solo se guardan durante la sesión de la pestaña. Puedes borrar estas preferencias al limpiar los datos del sitio.',
      ],
      camera: [
        'Cámara y realidad aumentada',
        'Se puede jugar en 3D sin cámara. En realidad aumentada, el navegador o el visor del dispositivo usa la cámara y los sensores para encontrar una superficie. El sitio coloca al personaje sin grabar ni enviar imágenes del entorno.',
        'Pide a un adulto que elija un espacio seguro, lejos de caras y documentos. Para apagar la cámara, sal de la realidad aumentada o cierra el visor. Al pausar la música, la cámara sigue encendida. Puedes retirar el permiso en los ajustes del dispositivo o del navegador.',
      ],
      visits: [
        'Medición de visitas',
        'Si aceptas, Google Analytics cuenta las visitas a las páginas para adultos y los toques en botones como Jugar y Planes. En la página de nuestros anuncios, Meta y TikTok también saben de la visita y la inscripción. Estos servicios reciben la dirección IP, datos del navegador e identificadores guardados en cookies, y pueden tratarlos en otros países. Ninguno recibe tu correo.',
        'Los juegos del mapa nunca cargan estos servicios. Rechazar no cambia nada en el sitio. Tu elección vale seis meses en este navegador y puedes cambiarla aquí.',
      ],
      email: [
        'Aviso de lanzamiento',
        'La inscripción es opcional y solo para adultos. Tu navegador envía los datos directamente a Brevo solo cuando envías el formulario. Con tu permiso, Brevo usa tu correo, idioma, plataforma y país, si lo indicas, para confirmar tu solicitud y enviar un único aviso. No incluyas datos de menores.',
        'Puedes retirar tu consentimiento cuando quieras. Está previsto borrar los datos de la lista tras el aviso o seis meses después de la confirmación, lo que ocurra primero. Si la app no llega en ese plazo, podrás inscribirte de nuevo. Para cancelar el aviso, introduce el código que te enviaremos por correo. Vercel procesa la solicitud con Brevo. Usamos identificadores protegidos en Upstash durante un máximo de 10 minutos para verificar el código y limitar los intentos. Para eliminar tus datos, escríbenos.',
      ],
      hosting: [
        'Alojamiento y servicios externos',
        'Cloudflare entrega las páginas y trata la dirección IP de cada visita para entregar el contenido y proteger el sitio. Cloudflare gestiona la conservación de esos registros. El equipo del sitio no recibe una lista de las direcciones IP de los visitantes.',
        'Si abres un enlace externo, como LinkedIn, ese servicio recibe la visita y aplica su propia política. Consulta la información de cada servicio para saber dónde trata los datos y durante cuánto tiempo.',
      ],
      app: [
        '¿Y la aplicación?',
        'Este aviso cubre el sitio web. La aplicación para Android está en pruebas y tendrá su propio aviso antes del lanzamiento. La aventura 07 del prototipo responde al toque. La voz, con Jump! y Dance!, solo se ha probado con adultos y se reconoce en el dispositivo. Un adulto autoriza la cámara y el micrófono por separado. El modo 3D táctil funciona sin ambos.',
        'En el modo de mesa de la aplicación, un adulto autoriza la cámara. ARCore de Google usa la cámara y los sensores para detectar superficies y recopila identificadores de cuenta o dispositivo, datos de uso, rendimiento y diagnóstico.',
      ],
      rights: [
        'Tus derechos y contacto',
        'La Ley General de Protección de Datos de Brasil (LGPD) exige priorizar el interés superior del menor. Puedes preguntar si hay datos tuyos o del menor que representas, solicitar acceso y corrección, saber con quién se comparten, retirar el consentimiento y pedir la eliminación cuando corresponda.',
        'Glaucia Lemos es la responsable del sitio. Escribe a hello@lubbli.com con el asunto “Privacidad” y explica tu solicitud. Evita enviar fotos, documentos o datos del menor. Guarda una copia. Si tu solicitud queda sin resolver, puedes recurrir a la autoridad brasileña de protección de datos (ANPD).',
      ],
    },
    unmeasured:
      'Hoy el sitio no mide visitas ni usa píxeles de anuncios. Si eso cambia, este aviso cambia antes y el sitio te pide permiso.',
    closed: 'Pronto podrás solicitar un aviso. Así funcionará.',
    open: 'La confirmación llega al correo del adulto.',
    contact: 'Escribir a hello@lubbli.com',
    send: 'Ayuda con mis datos',
    petition: 'Cómo recurrir a la ANPD',
    law: 'Consultar la LGPD',
  },
}
