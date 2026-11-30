<script>
    import { onMount, onDestroy } from "svelte";
    import * as THREE from "three";
    import { tweened } from "svelte/motion";
    import { cubicOut } from "svelte/easing";
    import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
    // import FinestraSVG from './finestra.svg?component';
    import {
        raDecToAltAz,
        altAzToXYZ,
        siteTime,
        formatSiteTime,
    } from "../lib/astro.js";

    export let globeStart = 0;

    let container;
    const latitude = -15.263;
    const longitude = -39.145;
    const radius = 80;

    let scene, camera, renderer, animationId;

    const sections = [
        {
            id: "pata",
            title: "Pata da Ema (Nhandu pysá)",
            month: "Março-Abril",
            arch: "Entre março e abril, a constelação já está acima do horizonte ao anoitecer, no quadrante Sul-Sudeste (azimute 153–158°). No início de março ainda está baixa, a cerca de 10° às 19h00, e pode ser enquadrada por janela horizontal baixa orientada a Sul-Sudeste; no fim de abril, ao anoitecer, já se encontra a 30–40°. Atinge a maior elevação, 42–46° sobre o meridiano Sul, por volta da 1h30 no início de março, das 23h45 no fim de março e das 21h30 no fim de abril: nesse momento é mais adequada janela vertical alta, pátio interno ou varanda aberta voltada a Sul, favorecendo um enquadramento amplo do céu austral. Em seguida desloca-se para Sul-Sudoeste, permanecendo visível até o fim da noite.",
            drawing: [3, 1, 4, 5],
        },
        {
            id: "colibri",
            title: "Colibrì (Mainamy)",
            month: "Março-Abril",
            arch: "Nos meses de março e abril, a constelação surge no quadrante Leste–Sudeste (azimute 108–116°). No início de março nasce por volta das 19h00 e pode ser enquadrada até cerca das 21h00 por janela horizontal baixa orientada a Leste–Sudeste; no fim de março já está a cerca de 15° ao anoitecer e, no fim de abril, a mais de 40°. Passa praticamente pelo zênite, a 81–88° de altura, por volta da 1h15 no início de março, das 23h20 no fim de março e das 21h20 no fim de abril: é a única destas constelações que pede uma abertura zenital ou um pátio interno descoberto. Depois desce em direção a Oeste–Sudoeste, onde se põe por volta das 5h30 no fim de março e das 3h45 no fim de abril.",
            drawing: [3, 6, 5],
        },
        {
            id: "jabuti",
            title: "Jabuti (Zauxihu Ragapaw)",
            month: "Maio",
            arch: "Em maio, a constelação surge no quadrante Leste-Nordeste (azimute 57–63°): nasce por volta das 19h00 no início do mês, das 18h10 em meados e das 17h10 no fim de maio, podendo ser enquadrada na subida por janela orientada a Leste-Nordeste. Atinge a maior elevação, 43–49° sobre o horizonte Norte, por volta da 0h30 no início de maio, das 23h35 em meados e das 22h35 no fim do mês; nesse momento são mais adequadas janela vertical alta ou varanda voltada a Norte, já que a constelação nunca se aproxima do zênite. Depois desloca-se para Noroeste, podendo ser observada por aberturas voltadas a Noroeste, e põe-se a Oeste-Noroeste perto do amanhecer em meados de maio e por volta das 4h00 no fim do mês.",
            drawing: [1, 4, 2],
        },
        {
            id: "ema",
            title: "Ema (Guirá Nhandú)",
            month: "Maio-Junho",
            arch: "Entre maio e junho, a constelação já está acima do horizonte ao anoitecer, no quadrante Sudeste. No início de maio ainda está baixa, a cerca de 15–25° entre 19h00 e 20h00, e pode ser enquadrada por janela horizontal baixa voltada a Sudeste, desde que o relevo local não ultrapasse a linha visual inferior; no fim de maio, nesse horário, já está a 30–40° e, no fim de junho, a mais de 50°. A cabeça (α e β Centauri) culmina a cerca de 44° sobre o meridiano Sul, enquanto a cauda, no Escorpião, sobe até quase 80°. O conjunto atinge a maior elevação por volta da 1h00 no início de maio, das 23h00 no fim de maio e das 21h00 no fim de junho: nesse momento recomenda-se pátio interno amplo ou varanda profunda voltada a Sul, permitindo acompanhar toda a sua extensão no céu austral. Depois desloca-se para Sudoeste, pondo-se perto do amanhecer em maio e por volta das 4h00 no fim de junho.",
            drawing: [3, 4, 5],
        },
        {
            id: "homenvelho",
            title: "Homem Velho (Tuiváe)",
            month: "Dezembro",
            arch: "Durante o mês de dezembro, a constelação surge no quadrante Leste (azimute 82–100°). No início do mês nasce por volta das 19h00 e sua emergência no horizonte pode ser valorizada por janela horizontal baixa orientada a Leste, desde que não haja obstrução topográfica significativa; em meados de dezembro, ao anoitecer, já está a cerca de 25° e, no fim do mês, a cerca de 40°. Atinge a maior elevação, entre 67° e 84° sobre o horizonte Norte, por volta da 0h45 no início de dezembro, das 23h50 em meados e das 22h45 no fim do mês: são mais adequadas janela vertical alta, pórtico ou pátio interno. Depois desloca-se para Oeste: no início do mês ainda está a cerca de 30° às 4h00 e pode ser enquadrada por abertura baixa voltada a Oeste, enquanto no fim de dezembro já se põe por volta desse horário.",
            drawing: [3, 1, 4, 5],
        },
        {
            id: "pleiade",
            title: "Plêiades (Seichú)",
            month: "Novembro",
            arch: "Em novembro, a constelação surge no quadrante Leste-Nordeste (azimute 65°): nasce por volta das 19h00 no início do mês, das 18h15 em meados e das 17h15 no fim de novembro, quando ao anoitecer já está a cerca de 15°. Pode ser enquadrada na subida por janela vertical orientada a Leste-Nordeste, valorizando sua configuração compacta. Atinge a maior elevação, cerca de 50° sobre o horizonte Norte, por volta da 0h35 no início do mês, das 23h40 em meados e das 22h45 no fim de novembro; nesse momento é mais adequada janela vertical alta ou varanda voltada a Norte, já que o aglomerado não passa pelo zênite. Depois desloca-se para Noroeste, onde pode ser observado por pátio interno ou aberturas voltadas a Noroeste, pondo-se a Oeste-Noroeste antes do amanhecer a partir de meados do mês.",
            drawing: [1, 4, 5],
        },
    ];

    let activeIndex = 0;
    const constellationGroups = {};

    // Tween
    const infoX = tweened(100, { duration: 500, easing: cubicOut });

    /* ================= ASTROMETRIC ================= */
    // 18:00 → 06:00 ora di Una, passo reale di 15 minuti
    function generateOrbit(star, start) {
        const points = [];
        const times = [];
        for (let i = 0; i <= 48; i++) {
            const t = new Date(start.getTime() + i * 15 * 60000);
            const { alt, az } = raDecToAltAz(star.ra, star.dec, t);
            if (alt > 0) {
                const p = altAzToXYZ(alt, az, radius + 1);
                points.push(new THREE.Vector3(p.x, p.y, p.z));
                times.push(t);
            }
        }
        return { points, times };
    }

    function createAltitudeCircles(radius, stepDeg = 5, segments = 64) {
        const group = new THREE.Group();
        for (let alt = stepDeg; alt <= 90; alt += stepDeg) {
            const altRad = THREE.MathUtils.degToRad(alt);
            const circleRadius = radius * Math.cos(altRad);
            const y = radius * Math.sin(altRad);

            const points = [];
            for (let i = 0; i <= segments; i++) {
                const az = (i / segments) * Math.PI * 2;
                points.push(
                    new THREE.Vector3(
                        circleRadius * Math.sin(az),
                        y,
                        circleRadius * Math.cos(az),
                    ),
                );
            }

            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({ color: 0x2a2a2b });
            const line = new THREE.Line(geometry, material);
            group.add(line);

            const canvas = document.createElement("canvas");
            canvas.width = 128;
            canvas.height = 32;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#888888";
            ctx.font = "18px Arial";
            ctx.fillText(`${alt}°`, 0, 18);

            const texture = new THREE.CanvasTexture(canvas);
            const spriteMat = new THREE.SpriteMaterial({ map: texture });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(10, 2.5, 1);
            sprite.position.set(circleRadius, y, 0);
            group.add(sprite);
        }
        return group;
    }

    function createCardinalAxes(length = 100) {
        const axesGroup = new THREE.Group();

        const createAxis = (dir, color, width = 1) => {
            const material = new THREE.LineBasicMaterial({ color });
            const geometry = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(0, 0.1, 0),
                dir.clone().multiplyScalar(length),
            ]);
            axesGroup.add(new THREE.Line(geometry, material));
        };

        // Assi
        createAxis(new THREE.Vector3(0, 0, -1), 0xffffff); // N
        createAxis(new THREE.Vector3(1, 0, 0), 0x777777); // E
        createAxis(new THREE.Vector3(0, 0, 1), 0x777777); // S
        createAxis(new THREE.Vector3(-1, 0, 0), 0x777777); // O

        // Label Nord
        const canvas = document.createElement("canvas");
        canvas.width = 128;
        canvas.height = 128;

        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "white";
        ctx.font = "Bold 36px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("N", 64, 64);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(spriteMaterial);

        sprite.scale.set(15, 15, 1);
        sprite.position.set(0, 5, -length - 5);

        axesGroup.add(sprite);

        scene.add(axesGroup);
    }

    /* ================= BUILD CONSTELLATION ================= */
    function buildConstellation(id, stars, color, date) {
        const group = new THREE.Group();
        group.visible = false;

        stars.forEach((star, starIdx) => {
            const { points, times } = generateOrbit(star, date);

            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({
                color,
                transparent: true,
                opacity: 0.8,
            });
            group.add(new THREE.Line(geometry, material));

            points.forEach((p, idx) => {
                if (idx % 4 === 0) {
                    const sphere = new THREE.Mesh(
                        new THREE.SphereGeometry(0.4, 16, 16),
                        new THREE.MeshBasicMaterial({ color }),
                    );
                    sphere.position.copy(p);
                    group.add(sphere);
                }
            });

            if (starIdx === 0 && points.length > 0) {
                const startPoint = points[0];
                const endPoint = points[points.length - 1];

                [startPoint, endPoint].forEach((p, idx) => {
                    const canvas = document.createElement("canvas");
                    canvas.width = 256;
                    canvas.height = 128;
                    const ctx = canvas.getContext("2d");
                    ctx.fillStyle = "#9ea7e5";
                    ctx.font = "bold 36px Arial";
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.fillText(
                        formatSiteTime(
                            idx === 0 ? times[0] : times[times.length - 1],
                        ),
                        canvas.width / 2,
                        canvas.height / 2,
                    );

                    const texture = new THREE.CanvasTexture(canvas);
                    texture.needsUpdate = true;
                    const sprite = new THREE.Sprite(
                        new THREE.SpriteMaterial({
                            map: texture,
                            transparent: true,
                        }),
                    );
                    sprite.scale.set(20, 10, 1);
                    sprite.position.set(p.x, p.y + 5, p.z);
                    group.add(sprite);
                });
            }
        });

        scene.add(group);
        constellationGroups[id] = group;
    }

    /* ================= SCROLL ================= */
    function updateConstellation() {
        Object.values(constellationGroups).forEach((g) => (g.visible = false));
        const key = sections[activeIndex]?.id;
        if (key) constellationGroups[key].visible = true;

        infoX.set(-100);
        setTimeout(() => infoX.set(0), 50);
    }

    function handleScroll() {
        const sectionHeight = window.innerHeight;
        const relativeScroll = window.scrollY - globeStart;

        if (relativeScroll < 0) return;

        let index = Math.floor(relativeScroll / sectionHeight);

        index = Math.max(0, Math.min(sections.length - 1, index));

        if (index !== activeIndex) {
            activeIndex = index;
            updateConstellation();
        }
    }

    /* ================= MOUNT ================= */
    onMount(() => {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x020414);

        createCardinalAxes();

        const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(500, 500),
            new THREE.MeshBasicMaterial({
                color: 0x020414,
                side: THREE.DoubleSide,
            }),
        );
        plane.rotation.x = -Math.PI / 2;
        plane.position.y = 0;
        scene.add(plane);

        function createVerticalAxis(length = 100) {
            const group = new THREE.Group();

            // linea zenit
            const material = new THREE.LineBasicMaterial({ color: 0xffffff });
            const geometry = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(0, length, 0),
            ]);

            const line = new THREE.Line(geometry, material);
            group.add(line);

            // sfera zenit
            const sphere = new THREE.Mesh(
                new THREE.SphereGeometry(0, 0, 0),
                new THREE.MeshBasicMaterial({ color: 0x00ffff }),
            );

            sphere.position.set(0, length, 0);
            group.add(sphere);

            scene.add(group);
        }
        createVerticalAxis(80);

        const archetype = new THREE.Mesh(
            new THREE.BoxGeometry(0, 0, 0),
            new THREE.MeshStandardMaterial({ color: 0xffffff, visible: false }),
        );
        archetype.position.y = 5;
        scene.add(archetype);

        const loader = new GLTFLoader();
        loader.load(
            import.meta.env.BASE_URL + "model/estrelar.glb",
            (gltf) => {
                const model = gltf.scene;
                model.scale.set(0.04, 0.04, 0.04);
                model.position.set(-5, -5, 20);
                archetype.add(model);
            },
            undefined,
            (error) => {
                console.error("Error", error);
            },
        );

        camera = new THREE.PerspectiveCamera(
            50,
            container.clientWidth / container.clientHeight,
            0.1,
            1000,
        );
        camera.position.set(200, 200, 200);
        camera.lookAt(0, 0, 0);

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        container.appendChild(renderer.domElement);

        scene.add(new THREE.AmbientLight(0xffffff, 0.6));

        const globe = new THREE.Mesh(
            new THREE.SphereGeometry(radius, 64, 64),
            new THREE.MeshBasicMaterial({
                color: 0x61581a,
                wireframe: true,
                transparent: true,
                opacity: 0.1,
            }),
        );
        scene.add(globe);

        scene.add(createAltitudeCircles(radius, 5));

        /* ====== COSTELLATIONS ====== */
        buildConstellation(
            "pata",
            [
                { name: "α Cru", ra: 12.4431, dec: -63.0992 },
                { name: "β Cru", ra: 12.7953, dec: -59.6889 },
                { name: "γ Cru", ra: 12.5194, dec: -57.115 },
                { name: "δ Cru", ra: 12.2522, dec: -58.7489 },
            ],
            0x9ea7e5,
            siteTime(2026, 4, 1, 18),
        );
        buildConstellation(
            "colibri",
            [
                { name: "γ Crv", ra: 12.2633, dec: -17.5417 },
                { name: "α Crv", ra: 12.4433, dec: -24.7333 },
                { name: "β Crv", ra: 12.5981, dec: -23.3964 },
                { name: "δ Crv", ra: 12.4975, dec: -16.5153 },
                { name: "ε Crv", ra: 12.1686, dec: -22.6197 },
            ],
            0x9ea7e5,
            siteTime(2026, 3, 25, 18),
        );
        buildConstellation(
            "jabuti",
            [
                { name: "α CrB", ra: 15.5781, dec: 26.7144 },
                { name: "β CrB", ra: 15.4636, dec: 29.1056 },
                { name: "γ CrB", ra: 15.7122, dec: 26.2956 },
                { name: "δ CrB", ra: 15.8264, dec: 26.0683 },
                { name: "ε CrB", ra: 15.9597, dec: 26.8778 },
                { name: "ι CrB", ra: 16.0239, dec: 29.8508 },
                { name: "θ CrB", ra: 15.5486, dec: 31.3589 },
            ],
            0x9ea7e5,
            siteTime(2026, 5, 15, 18),
        );
        buildConstellation(
            "ema",
            [
                { name: "α Cen", ra: 14.6564, dec: -60.8303 },
                { name: "β Cen", ra: 14.1008, dec: -60.2969 },
                { name: "α Mus", ra: 12.6675, dec: -69.1108 },
                { name: "β Cir", ra: 15.3247, dec: -58.69 },
                { name: "β TrA", ra: 15.9514, dec: -63.3075 },
                { name: "ε¹ Ara", ra: 17.0189, dec: -53.0181 },
                { name: "α Ara", ra: 17.5544, dec: -49.7308 },
                { name: "θ Sco", ra: 17.6453, dec: -42.8517 },
                { name: "γ Sco", ra: 16.0972, dec: -22.4928 },
                { name: "α Sco", ra: 16.5144, dec: -26.2961 },
                { name: "δ Sco", ra: 16.03, dec: -22.4939 },
                { name: "ζ Lup", ra: 15.2356, dec: -51.9897 },
                { name: "γ Lup", ra: 15.635, dec: -41.0639 },
            ],
            0x9ea7e5,
            siteTime(2026, 6, 1, 18),
        );
        buildConstellation(
            "homenvelho",
            [
                { name: "α Ori", ra: 5.9194, dec: 7.4069 },
                { name: "γ Ori", ra: 5.4186, dec: 6.3494 },
                { name: "β Ori", ra: 5.2422, dec: -8.2014 },
                { name: "δ Ori", ra: 5.5333, dec: -0.2989 },
                { name: "ε Ori", ra: 5.6033, dec: -1.2017 },
                { name: "ζ Ori", ra: 5.6792, dec: -1.9425 },
                { name: "κ Ori", ra: 5.7958, dec: -9.6694 },
                { name: "π³ Ori", ra: 4.8306, dec: 6.9611 },
                { name: "π⁵ Ori", ra: 4.9042, dec: 7.7789 },
                { name: "15 Ori", ra: 5.1889, dec: 2.4167 },
                { name: "β Eri", ra: 5.1306, dec: -5.0864 },
                { name: "α Tau", ra: 4.5986, dec: 16.5092 },
                { name: "M45", ra: 3.7833, dec: 24.1167 },
            ],
            0x9ea7e5,
            siteTime(2026, 12, 15, 18),
        );
        buildConstellation(
            "pleiade",
            [
                { name: "16 Tau", ra: 3.7467, dec: 24.2889 },
                { name: "17 Tau", ra: 3.7478, dec: 24.1128 },
                { name: "19 Tau", ra: 3.7533, dec: 24.4669 },
                { name: "20 Tau", ra: 3.7636, dec: 24.3672 },
                { name: "21 Tau", ra: 3.765, dec: 24.5542 },
                { name: "23 Tau", ra: 3.7719, dec: 23.9478 },
                { name: "25 Tau", ra: 3.7914, dec: 24.1047 },
            ],
            0x9ea7e5,
            siteTime(2026, 11, 15, 18),
        );

        updateConstellation(); // importante: mostra subito la prima costellazione

        function animate() {
            animationId = requestAnimationFrame(animate);
            scene.rotation.y += 0.01;
            renderer.render(scene, camera);
        }
        animate();

        window.addEventListener("scroll", handleScroll);
        window.addEventListener("resize", () => {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        });

        onDestroy(() => {
            cancelAnimationFrame(animationId);
            renderer.dispose();
            window.removeEventListener("scroll", handleScroll);
        });
    });
</script>

<div class="layout">
    <div bind:this={container} class="globe"></div>

    <div class="info" style="--sections:{sections.length}">
        <div class="info-content">
            <p>
                <!--  Colônia de Una, Bahia ✤ Lat {latitude.toFixed(3)}°, Lon {longitude.toFixed(
                    3,
                )}° -->
                Colônia de Una, Bahia ✤ Escala de Bortle: 3-5
            </p>
            <h2>{sections[activeIndex]?.title}</h2>
            <p style="">
                Aparição e melhor época de observação: {sections[activeIndex]
                    ?.month}
            </p>
            <div
                style="height:20px;border-bottom: #9ea7e5 1px solid;padding-bottom:10px;width:50%;text-align: center;margin:auto"
            ></div>
            <p style="font-size: 0.9em;padding:30px">
                {sections[activeIndex]?.arch}
            </p>

            <div class="drawing-container">
                {#each sections[activeIndex]?.drawing ?? [] as img}
                    <img
                        src={`${import.meta.env.BASE_URL}img/${img}.png`}
                        alt={`drawing-${img}`}
                        class="drawing-image"
                    />
                {/each}
            </div>
        </div>

        {#each sections as _}
            <div class="scroll-section"></div>
        {/each}
    </div>
</div>

<style>
    .layout {
        display: grid;
        grid-template-columns: 60% 40%;
    }
    .globe {
        height: 100vh;
        position: sticky;
        top: 0;
    }

    .info {
        position: relative;
    }

    .info-content {
        font-family: "Gabarito", sans-serif;
        position: sticky;
        top: 10%;
        margin-left: auto;
        padding: 1.1rem;
        color: #9ea7e5;
        background: #020414;
        border-radius: 1rem;
        z-index: 10;
    }

    .info-content h2 {
        font-size: 1.8em;
        font-weight: 500;
        text-transform: uppercase;
        margin-block-start: 0.4rem;
        margin-block-end: 0.4rem;
    }

    .info-content h3 {
        font-size: 1.1em;
        font-weight: 500;
        margin-block-start: 0.2rem;
        margin-block-end: 0.2rem;
    }

    .info-content p {
        margin-block-start: 0.2rem;
        margin-block-end: 0.2rem;
    }

    .scroll-section {
        height: 100vh;
    }

    .drawing-container {
        margin-top: 1.5rem;
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
        justify-content: center;
    }

    .drawing-image {
        width: auto;
        height: 150px;
        border-radius: 8px;
        transition: transform 0.3s ease;
    }

    .drawing-image:hover {
        transform: scale(1.05);
    }

    .svg-container {
        margin-top: 1rem;
        width: 150px; /* regola la larghezza come serve */
        height: auto;
    }

    body {
        margin: 0;
        background: #020414;
    }

    @media (max-width: 768px) {
        .layout {
            display: grid;
            grid-template-columns: 50% 50%;
        }

        .info-content {
            font-size: 0.8em;
            top: 1%;
        }

        .info-content p {
            padding: 2px !important;
        }

        .drawing-container {
            display: none;
        }
    }
</style>
