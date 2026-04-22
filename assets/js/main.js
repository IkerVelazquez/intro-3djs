        import * as THREE from 'three';

        import Stats from 'three/addons/libs/stats.module.js';

        import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
        import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
        import { GUI } from 'three/addons/libs/lil-gui.module.min.js';

        const manager = new THREE.LoadingManager();

        let camera, scene, renderer, stats, object, loader, guiMorphsFolder;
        let mixer;
        let actions = {};
        let activeAction;

        const timer = new THREE.Timer();
        timer.connect(document);

        const params = {
            asset: 'Mutant'
        };

        const animationsList = [
        { name: "Taunt", file: "Taunt.fbx" },
        { name: "Reaction", file: "Reaction.fbx" },
        { name: "Swimming", file: "Swimming.fbx" },
        { name: "Boxing", file: "Boxing.fbx" },
        { name: "Flair", file: "Flair.fbx" }
        ];


        const assets = [
            'Samba Dancing',
            'morph_test',
            'monkey',
            'monkey_embedded_texture',
            'vCube',
        ];


        init();

        function init() {

            const container = document.createElement('div');
            document.body.appendChild(container);

            camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 2000);
            camera.position.set(100, 200, 300);

            scene = new THREE.Scene();
            scene.background = new THREE.Color(0xa0a0a0);
            scene.fog = new THREE.Fog(0xa0a0a0, 200, 1000);

            const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 5);
            hemiLight.position.set(0, 200, 0);
            scene.add(hemiLight);

            const dirLight = new THREE.DirectionalLight(0xffffff, 5);
            dirLight.position.set(0, 200, 100);
            dirLight.castShadow = true;
            dirLight.shadow.camera.top = 180;
            dirLight.shadow.camera.bottom = - 100;
            dirLight.shadow.camera.left = - 120;
            dirLight.shadow.camera.right = 120;
            scene.add(dirLight);

            // scene.add( new THREE.CameraHelper( dirLight.shadow.camera ) );

            // ground
            const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshPhongMaterial({ color: 0x999999, depthWrite: false }));
            mesh.rotation.x = - Math.PI / 2;
            mesh.receiveShadow = true;
            scene.add(mesh);

            const grid = new THREE.GridHelper(2000, 20, 0x000000, 0x000000);
            grid.material.opacity = 0.2;
            grid.material.transparent = true;
            scene.add(grid);

            loader = new FBXLoader(manager);
            loadModel();

            renderer = new THREE.WebGLRenderer({ antialias: true });
            renderer.setPixelRatio(window.devicePixelRatio);
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setAnimationLoop(animate);
            renderer.shadowMap.enabled = true;
            container.appendChild(renderer.domElement);

            const controls = new OrbitControls(camera, renderer.domElement);
            controls.target.set(0, 100, 0);
            controls.update();

            window.addEventListener('resize', onWindowResize);

            // stats
            stats = new Stats();
            container.appendChild(stats.dom);

            const gui = new GUI();
            gui.add(params, 'asset', assets).onChange(function (value) {

                loadAsset(value);

            });

            guiMorphsFolder = gui.addFolder('Morphs').hide();

        }

        function loadModel() {
        loader.load('./assets/models/fbx/Mutant.fbx', function (fbx) {

            object = fbx;
            mixer = new THREE.AnimationMixer(object);

            scene.add(object);

            loadAnimations();

            });
        }


        function loadAnimations() {

        animationsList.forEach(anim => {

            loader.load('./assets/models/fbx/' + anim.file, function (animData) {

                const clip = animData.animations[0];
                const action = mixer.clipAction(clip);

                actions[anim.name] = action;

                if (!activeAction) {
                    activeAction = action;
                    action.play();
                }

                });

            });

        }

        function onWindowResize() {

            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();

            renderer.setSize(window.innerWidth, window.innerHeight);

        }

        //

        function animate() {

            timer.update();

            const delta = timer.getDelta();

            if (mixer) mixer.update(delta);

            renderer.render(scene, camera);

            stats.update();

        }

        function playAnimation(name) {

        const newAction = actions[name];

        if (newAction && newAction !== activeAction) {

            newAction.reset().play();
            activeAction.crossFadeTo(newAction, 0.5, true);
            activeAction = newAction;

            }

        }


        window.addEventListener("keydown", (e) => {

        switch (e.key) {
            case "1": playAnimation("Taunt"); break;
            case "2": playAnimation("Reaction"); break;
            case "3": playAnimation("Swimming"); break;
            case "4": playAnimation("Boxing"); break;
            case "5": playAnimation("Flair"); break;
            }

        });

