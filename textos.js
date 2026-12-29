const TXT = {
  es: {
    title: 'Tu guitarra ahora es un sinte', lead: 'Quimera sigue lo que tocas y lo convierte en voces de sintetizador al momento. Sin pastilla MIDI: solo tu guitarra y tu tarjeta de sonido.',
    navInside: 'Por dentro', navDownload: 'Descargar', navInstall: 'Instalar', how: 'Dentro del zip tienes el instalador y la guía en PDF. Quien te invitó verá que lo has descargado.', howLink: 'Ver cómo instalarlo', prev: 'Sonido anterior', next: 'Sonido siguiente', play: 'Escuchar', stop: 'Parar', loading: 'Cargando',
    demoNote: 'Gira el mando mientras suena. Son dos guitarras grabadas por línea; lo demás lo pone Quimera.', take1: 'Guitarra 1', take2: 'Guitarra 2', guitar: 'Guitarra', synth: 'Sinte', knob: 'Mezcla entre guitarra y sinte',
    songTitle: 'En una mezcla', songText: 'Un ejemplo de Quimera dentro de una mezcla.', songSeek: 'Posición en la mezcla',
    tab: { synth: 'Cuatro ondas, filtro, envolvente, LFO y siete efectos. Con Synth mix decides cuánta guitarra se queda debajo, y con Freeze congelas un acorde para tocar encima.', amp: 'Cinco amplis, seis cajas y tres micros que acercas o alejas del cono. También puedes cargar tu propio IR o tocar sin caja.', mix: 'La guitarra a un lado y el sinte al otro. Pueden sonar juntos o repartirse graves y agudos por donde tú digas.' },
    alt: { synth: 'Pantalla Synth de Quimera', amp: 'Pantalla Amp de Quimera, con el amplificador dibujado en la tele', mix: 'Pantalla Mix de Quimera' },
    dlTitle: 'Descargar', dlText: 'Quimera está en pruebas y se entra con invitación. Escribe el correo al que te llegó y el código que venía con ella.', email: 'Correo', code: 'Código', enter: 'Entrar', checking: 'Comprobando',
    unlocked: 'Ya estás dentro. Elige tu sistema', get: 'Descargar', again: 'Otra vez',
    wrong: 'Ese correo y ese código no coinciden. Usa el mismo correo al que te llegó la invitación.', empty: 'Faltan el correo o el código.', net: 'No se ha podido descargar. Mira tu conexión y prueba otra vez.',
    guide: {
      title: 'Cómo instalarlo', pdf: 'Guía en PDF', help: 'Si algo no va', install: 'Instalar', needsTitle: 'Qué necesitas',
      win: {
        needs: 'Windows 10 u 11 de 64 bits. Como plugin, un programa de música de 64 bits que admita VST3, como Ableton Live 10.1 o posterior.',
        steps: ['Guarda tu proyecto y cierra Ableton', 'Haz clic derecho en el zip descargado, elige Extraer todo y abre Quimera-Setup-1.2.0.exe', 'Si sale "Windows protegió su PC", pulsa Más información y luego Ejecutar de todas formas. Sale porque la versión de prueba no está firmada', 'Acepta el permiso que pide Windows y elige qué instalar: el plugin VST3, el programa suelto o los dos', 'Abre Ableton, busca Quimera en Plug-ins, VST3, y arrástralo a la pista de audio de tu guitarra'],
        help: [['No aparece en Ableton', 'En los ajustes de Ableton, sección Plug-Ins, activa las carpetas de sistema VST3 y vuelve a explorar.'], ['No suena en el programa suelto', 'Pulsa Options, Audio/MIDI Settings, elige tu tarjeta de sonido y desmarca Mute audio input. Usa auriculares para que no se acople.'], ['El navegador avisa de la descarga', 'Elige Conservar. Pasa con archivos nuevos que aún ha bajado poca gente.'], ['Actualizar o desinstalar', 'Para actualizar, instala la versión nueva encima. Para quitarlo, ve a Configuración, Aplicaciones, Quimera.']]
      },
      mac: {
        needs: 'macOS 11 o posterior, con chip Apple o Intel. Como plugin, un programa de música que admita VST3 o Audio Unit, como Ableton Live, Logic o GarageBand.',
        steps: ['Guarda tu proyecto y cierra Ableton o Logic', 'Abre el zip descargado y haz doble clic en Quimera-1.2.0-Mac.pkg. El Mac lo bloqueará: cierra el aviso sin moverlo a la papelera', 'Ve a Ajustes del Sistema, Privacidad y seguridad, baja hasta Seguridad y pulsa Abrir igualmente. Sale porque la versión de prueba no está firmada', 'Sigue los pasos y escribe la contraseña de tu Mac cuando la pida. En Personalizar eliges VST3, Audio Unit o programa suelto', 'Abre tu programa de música y pon Quimera en la pista de audio de tu guitarra. En Logic está en los efectos, Audio Units, Quimera Audio'],
        help: [['No aparece en Ableton', 'En los ajustes de Ableton, sección Plug-Ins, activa las carpetas de sistema VST3 o Audio Units y vuelve a explorar.'], ['No aparece en Logic', 'Cierra Logic y ábrelo otra vez. Si sigue sin salir, búscalo en el gestor de módulos y vuelve a explorarlo.'], ['No llega sonido', 'Si el Mac pide permiso para usar el micrófono, acéptalo: por ahí entra la guitarra. En el programa suelto, pulsa Options, Audio/MIDI Settings, elige tu tarjeta y desmarca Mute audio input. Usa auriculares para que no se acople.'], ['Actualizar o desinstalar', 'Para actualizar, instala la versión nueva encima. Para quitarlo, borra lo que instalaras: /Library/Audio/Plug-Ins/VST3/Quimera.vst3, /Library/Audio/Plug-Ins/Components/Quimera.component y /Applications/Quimera.app']]
      }
    },
    foot: 'Versión de prueba. Cuéntale qué tal a quien te invitó'
  },
  en: {
    title: 'Your guitar is now a synth', lead: 'Quimera follows what you play and turns it into synth voices as you go. No MIDI pickup: just your guitar and your audio interface.',
    navInside: 'Inside', navDownload: 'Download', navInstall: 'Install', how: 'The zip holds the installer and a PDF guide. Whoever invited you will see that you downloaded it.', howLink: 'See how to install it', prev: 'Previous sound', next: 'Next sound', play: 'Listen', stop: 'Stop', loading: 'Loading',
    demoNote: 'Turn the knob while it plays. These are two guitars recorded straight in; Quimera does the rest.', take1: 'Guitar 1', take2: 'Guitar 2', guitar: 'Guitar', synth: 'Synth', knob: 'Mix between guitar and synth',
    songTitle: 'In a mix', songText: 'An example of Quimera inside a mix.', songSeek: 'Position in the mix',
    tab: { synth: 'Four waves, filter, envelope, LFO and seven effects. Synth mix sets how much guitar stays underneath, and Freeze holds a chord so you can play over it.', amp: 'Five amps, six cabs and three mics you move closer to the cone or further away. You can load your own IR too, or play with no cab.', mix: 'Guitar on one side, synth on the other. Play them together or split lows and highs wherever you like.' },
    alt: { synth: 'Quimera Synth screen', amp: 'Quimera Amp screen, with the amplifier drawn on the TV', mix: 'Quimera Mix screen' },
    dlTitle: 'Download', dlText: 'Quimera is being tested and you need an invitation. Enter the email it was sent to and the code that came with it.', email: 'Email', code: 'Code', enter: 'Enter', checking: 'Checking',
    unlocked: 'You are in. Pick your system', get: 'Download', again: 'Again',
    wrong: 'That email and code do not match. Use the same email your invitation was sent to.', empty: 'The email or the code is missing.', net: 'The download did not work. Check your connection and try again.',
    guide: {
      title: 'How to install', pdf: 'PDF guide', help: 'If something goes wrong', install: 'Install', needsTitle: 'What you need',
      win: {
        needs: 'Windows 10 or 11, 64-bit. To use it as a plugin, 64-bit music software that supports VST3, such as Ableton Live 10.1 or later.',
        steps: ['Save your project and close Ableton', 'Right-click the downloaded zip, choose Extract All and open Quimera-Setup-1.2.0.exe', 'If you see "Windows protected your PC", click More info, then Run anyway. It appears because this test version is not signed', 'Accept the Windows permission prompt and choose what to install: the VST3 plugin, the standalone app or both', 'Open Ableton, find Quimera under Plug-ins, VST3, and drag it onto your guitar audio track'],
        help: [['It is not in Ableton', 'In Ableton settings, Plug-Ins section, turn on the VST3 system folders and rescan.'], ['No sound in the standalone app', 'Click Options, Audio/MIDI Settings, choose your audio interface and untick Mute audio input. Use headphones to avoid feedback.'], ['The browser warns about the download', 'Choose Keep. It happens with new files that few people have downloaded.'], ['Update or uninstall', 'To update, install the new version on top. To remove it, go to Settings, Apps, Quimera.']]
      },
      mac: {
        needs: 'macOS 11 or later, Apple or Intel chip. To use it as a plugin, music software that supports VST3 or Audio Unit, such as Ableton Live, Logic or GarageBand.',
        steps: ['Save your project and close Ableton or Logic', 'Open the downloaded zip and double-click Quimera-1.2.0-Mac.pkg. Your Mac will block it: close the message without moving it to the Trash', 'Go to System Settings, Privacy & Security, scroll down to Security and click Open Anyway. It appears because this test version is not signed', 'Follow the steps and type your Mac password when asked. Customize lets you pick VST3, Audio Unit or the standalone app', 'Open your music software and put Quimera on your guitar audio track. In Logic it is under Audio FX, Audio Units, Quimera Audio'],
        help: [['It is not in Ableton', 'In Ableton settings, Plug-Ins section, turn on the VST3 system folders or Audio Units and rescan.'], ['It is not in Logic', 'Quit Logic and open it again. If it is still missing, find it in the Plug-in Manager and rescan it.'], ['No sound coming in', 'If your Mac asks for permission to use the microphone, accept it: that is how the guitar gets in. In the standalone app, click Options, Audio/MIDI Settings, choose your interface and untick Mute audio input. Use headphones to avoid feedback.'], ['Update or uninstall', 'To update, install the new version on top. To remove it, delete what you installed: /Library/Audio/Plug-Ins/VST3/Quimera.vst3, /Library/Audio/Plug-Ins/Components/Quimera.component and /Applications/Quimera.app']]
      }
    },
    foot: 'Test version. Tell whoever invited you how it goes'
  }
};
