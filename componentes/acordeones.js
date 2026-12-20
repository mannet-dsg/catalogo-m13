console.log("ACORDEONES V4 CARGADO");
const configuracion = [
    {
        id: "web",
        card: "web-card",
        pregunta: "pregunta-web",
        telefono: "5215667331115"
    },
    {
        id: "diseno",
        card: "diseno-card",
        pregunta: "pregunta-diseno",
        telefono: "5215667331115"
    },
    {
        id: "soporte",
        card: "soporte-card",
        pregunta: "pregunta-soporte",
        telefono: "5215667331115"
    }
];

configuracion.forEach(iniciarServicio);

function iniciarServicio(config){

    const tarjeta = document.getElementById(config.card);

    if(!tarjeta) return;

    const titulo = tarjeta.querySelector(".titulo-acordeon");
    const contenido = tarjeta.querySelector(".contenido-acordeon");
    const contenedor = document.getElementById(config.pregunta);

    let indice = 0;
    let respuestas = [];

    function mostrarPregunta(){

        const pregunta = servicios[config.id].preguntas[indice];

        let html = `
            <p><strong>${pregunta.pregunta}</strong></p>
        `;

        pregunta.opciones.forEach(opcion=>{

            html += `
                <button class="opcion" data-opcion="${opcion}">
                    ${opcion}
                </button>
            `;

        });

        if(indice > 0){
            html += `
                <button class="opcion volver" type="button">
                    ← Volver
                </button>
            `;
        }

        contenedor.innerHTML = html;

        const botonVolver = contenedor.querySelector(".volver");
        if(botonVolver){
            botonVolver.addEventListener("click",function(evento){
                evento.stopPropagation();
                indice--;
                respuestas.pop();
                mostrarPregunta();
            });
        }

        contenedor.querySelectorAll(".opcion:not(.volver)").forEach(boton=>{

            boton.addEventListener("click",function(evento){
                evento.stopPropagation();

                respuestas.push(this.dataset.opcion);

                indice++;

                if(indice < servicios[config.id].preguntas.length){

                    mostrarPregunta();

                }else{

                    let resumen = `<h3>Resumen</h3>`;

                    servicios[config.id].preguntas.forEach((p,i)=>{

                        resumen += `
                            <p>
                                <strong>${p.pregunta}</strong><br>
                                ${respuestas[i]}
                            </p>
                        `;

                    });

                    resumen += `
                        <button class="opcion volver" type="button">
                            ← Volver
                        </button>
                        <button id="whatsapp-${config.id}">
                            📲 Enviar por WhatsApp
                        </button>
                    `;

                    contenedor.innerHTML = resumen;

                    contenedor.querySelector(".volver")
                    .addEventListener("click",function(evento){
                        evento.stopPropagation();
                        indice = servicios[config.id].preguntas.length - 1;
                        respuestas.pop();
                        mostrarPregunta();
                    });

                    document
                    .getElementById(`whatsapp-${config.id}`)
                    .addEventListener("click",function(evento){
                        evento.stopPropagation();

                        let mensaje = `Hola, me interesa el servicio de ${servicios[config.id].titulo}.\n\n`;

                        servicios[config.id].preguntas.forEach((p,i)=>{

                            mensaje += `${p.pregunta}\n${respuestas[i]}\n\n`;

                        });

                        window.open(
                            `https://wa.me/${config.telefono}?text=`+
                            encodeURIComponent(mensaje),
                            "_blank"
                        );

                    });

                }

            });

        });

    }

    // Título original con su emoji: solo cambia la flecha, el icono nunca se pierde
    const tituloBase = titulo.textContent.replace(/[\u25B2\u25BC]\s*$/, "").trim();
    let abierto = false;
    let iniciado = false;

    function abrir(){
        if(abierto) return;
        abierto = true;
        contenido.style.display = "block";
        titulo.textContent = tituloBase + " \u25B2";
        tarjeta.setAttribute("aria-expanded", "true");
        if(!iniciado){
            iniciado = true;
            indice = 0;
            respuestas = [];
            mostrarPregunta();
        }
    }

    function cerrar(){
        if(!abierto) return;
        abierto = false;
        contenido.style.display = "none";
        titulo.textContent = tituloBase + " \u25BC";
        tarjeta.setAttribute("aria-expanded", "false");
    }

    const conMouse = window.matchMedia("(hover: hover) and (pointer: fine)");

    // Computadora: al pasar el mouse sobre la tarjeta se despliega,
    // al quitarlo se cierra. Se puede interactuar con las opciones.
    tarjeta.addEventListener("mouseenter", function(){
        if(conMouse.matches) abrir();
    });
    tarjeta.addEventListener("mouseleave", function(){
        if(conMouse.matches) cerrar();
    });

    // Celular / toque: tocar la tarjeta abre. Ya abierto, seleccionar
    // preguntas/opciones nunca cierra (esos botones detienen la propagación
    // y además aquí se ignora todo lo que no sea el encabezado).
    // Solo tocar el encabezado/letras de la tarjeta cierra.
    tarjeta.addEventListener("click", function(evento){
        if(evento.target.closest(".contenido-acordeon")) return;
        if(conMouse.matches){
            abrir();
        }else if(!abierto){
            abrir();
        }else if(evento.target.closest(".titulo-acordeon")){
            cerrar();
        }
    });

    tarjeta.style.cursor = "pointer";
    tarjeta.setAttribute("aria-expanded", "false");
}
