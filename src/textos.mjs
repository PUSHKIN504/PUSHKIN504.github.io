// Todo el texto del sitio. Para cambiar algo: edítalo aquí y ejecuta «npm run construir».
export const comun = { nombre: 'Jason Sanchez', correo: 'jasonjeremy504@gmail.com', github: 'https://github.com/PUSHKIN504', sitio: 'https://pushkin504.github.io/' };
export const es = {
  lang: 'es', titulo: 'Jason Sanchez, desarrollador de software', desc: 'Desarrollador de software en Honduras. Sistemas web, de escritorio y móviles con .NET, Angular, SQL Server y Flutter.',
  nav: ['Proyectos', 'Experiencia', 'Contacto'], otro: 'English', saltar: 'Ir al contenido',
  intro: 'Desarrollador de software en Honduras. Hago sistemas web, de escritorio y móviles, y estudio Ingeniería Mecatrónica.',
  ver: 'Ver proyectos', escribir: 'Escribirme', pista: 'Mueve el cursor y el brazo te sigue. Mantén presionado para cerrar la pinza.', pistaTactil: 'Toca la portada y el brazo irá hacia tu dedo.',
  abrir: 'Abrir el proyecto', codigo: 'Ver código', demo: 'Probar la demostración',
  chern: { h: 'Chernóbil por dentro', p: 'Un recorrido 3D por la Unidad 4, desde la noche del accidente hasta hoy. El edificio se puede cortar, girar y explorar sala por sala, y un modelo físico del reactor mueve el laboratorio y un juego en la sala de control.', alt: 'Edificio del reactor cortado por la mitad en 3D: el núcleo, las bombas y los separadores de vapor',
    d: [['54', 'equipos y salas con su nombre'], ['3', 'turnos jugables en la sala de control']], t: 'JavaScript, Three.js, simulación física' },
  ciclo: { h: 'CycleSense', p: 'Una app que predice la próxima menstruación y dice qué tan segura está. En lugar de una sola fecha, muestra la probabilidad de cada día. Los registros se guardan cifrados en el teléfono y funciona sin internet.', alt1: 'Pantalla de CycleSense con la probabilidad de cada día', alt2: 'Pantalla de CycleSense con las fases estimadas del ciclo',
    d: [['2,9 días', 'de error medio en 2582 predicciones con ciclos reales'], ['36', 'operaciones en la API']], t: 'Angular, ASP.NET Core, SQL Server, Python', nota: 'Proyecto experimental. No es un método anticonceptivo ni un dispositivo médico. Las pantallas usan datos inventados.' },
  exp: 'Experiencia', trabajos: [
    { e: 'Laboratorio Farsiman', f: 'Enero de 2025 a hoy', l: ['A cargo del desarrollo de sistemas para planta y producción.', 'Trabajo directo con I+D, Control de Calidad y Administración.'] },
    { e: 'Asociación Hondureña de Maquiladores', f: 'Noviembre de 2023 a noviembre de 2024', l: ['Bases de datos en SQL Server.', 'APIs con ASP.NET Core.', 'Interfaces en Angular 17.', 'Aplicaciones móviles con Flutter.'] }],
  her: 'Con qué trabajo', grupos: [['Servidor', 'C#, ASP.NET Core, FastAPI, arquitectura Onion, API Gateway con Ocelot, WebSockets'], ['Web y móvil', 'Angular, React, JavaScript, Tailwind, Bootstrap, Flutter'], ['Escritorio', 'Tauri, Python, C#'], ['Datos', 'SQL Server, PostgreSQL, MySQL, MongoDB, Power BI, Reporting Services'], ['Despliegue', 'Docker, Kubernetes, Azure, Azure DevOps, Git'], ['Automatización e IA', 'Power Automate, integración de LLM, orquestación de agentes, Claude Code, GitHub Copilot']],
  edu: 'Formación', estudios: [['Ingeniería Mecatrónica', 'UTH, desde 2025'], ['BTP en Informática', 'Instituto San José «La Salle», 2020 a 2022']],
  con: 'Hablemos', conp: '¿Tienes una vacante o un proyecto? Escríbeme y te respondo.',
};
export const en = {
  lang: 'en', titulo: 'Jason Sanchez, software developer', desc: 'Software developer in Honduras. Web, desktop and mobile software with .NET, Angular, SQL Server and Flutter.',
  nav: ['Projects', 'Experience', 'Contact'], otro: 'Español', saltar: 'Skip to content',
  intro: 'Software developer in Honduras. I build web, desktop and mobile software, and I’m studying Mechatronics Engineering.',
  ver: 'See projects', escribir: 'Email me', pista: 'Move the cursor and the arm follows. Press and hold to close the gripper.', pistaTactil: 'Tap here and the arm will reach for your finger.',
  abrir: 'Open the project', codigo: 'View code', demo: 'Try the demo',
  chern: { h: 'Inside Chernobyl', p: 'A 3D tour of Unit 4, from the night of the accident to today. You can cut the building open, turn it and explore it room by room, and a physics model of the reactor drives the lab and a control room game. In Spanish.', alt: '3D reactor building cut in half, showing the core, the pumps and the steam separators',
    d: [['54', 'named rooms and pieces of equipment'], ['3', 'playable shifts in the control room']], t: 'JavaScript, Three.js, physics simulation' },
  ciclo: { h: 'CycleSense', p: 'An app that predicts the next period and says how sure it is. Instead of a single date, it shows the probability of each day. Records are stored encrypted on the phone and it works offline. In Spanish.', alt1: 'CycleSense screen with the probability of each day', alt2: 'CycleSense screen with the estimated cycle phases',
    d: [['2.9 days', 'mean error over 2,582 predictions on real cycles'], ['36', 'API operations']], t: 'Angular, ASP.NET Core, SQL Server, Python', nota: 'Experimental project. Not a contraceptive method or a medical device. The screens use made-up data.' },
  exp: 'Experience', trabajos: [
    { e: 'Laboratorio Farsiman', f: 'January 2025 to present', l: ['In charge of systems development for the plant and production area.', 'Working directly with R&D, Quality Control and Administration.'] },
    { e: 'Asociación Hondureña de Maquiladores', f: 'November 2023 to November 2024', l: ['SQL Server databases.', 'APIs with ASP.NET Core.', 'Front ends in Angular 17.', 'Mobile apps with Flutter.'] }],
  her: 'What I work with', grupos: [['Back end', 'C#, ASP.NET Core, FastAPI, Onion architecture, API Gateway with Ocelot, WebSockets'], ['Web and mobile', 'Angular, React, JavaScript, Tailwind, Bootstrap, Flutter'], ['Desktop', 'Tauri, Python, C#'], ['Data', 'SQL Server, PostgreSQL, MySQL, MongoDB, Power BI, Reporting Services'], ['Deployment', 'Docker, Kubernetes, Azure, Azure DevOps, Git'], ['Automation and AI', 'Power Automate, LLM integration, agent orchestration, Claude Code, GitHub Copilot']],
  edu: 'Education', estudios: [['Mechatronics Engineering', 'UTH, since 2025'], ['Technical diploma in Computing (BTP)', 'Instituto San José “La Salle”, 2020 to 2022']],
  con: 'Let’s talk', conp: 'Hiring, or have a project in mind? Write to me and I’ll reply.',
};
