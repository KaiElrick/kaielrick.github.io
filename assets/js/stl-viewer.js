// Click-to-load STL viewer. three.js is only downloaded when the visitor asks for the model.
// Markup: <div class="viewer" data-stl="path.stl"><img class="viewer-poster" ...><button class="viewer-btn">…</button></div>
document.querySelectorAll('.viewer[data-stl]').forEach(function (el) {
  var btn = el.querySelector('.viewer-btn');
  if (!btn) return;

  btn.addEventListener('click', async function () {
    btn.disabled = true;
    btn.textContent = 'Loading model…';
    try {
      var [THREE, { STLLoader }, { OrbitControls }] = await Promise.all([
        import('three'),
        import('three/addons/loaders/STLLoader.js'),
        import('three/addons/controls/OrbitControls.js')
      ]);
      var geometry = await new STLLoader().loadAsync(el.dataset.stl);
      if (el.dataset.flip) geometry.rotateX(Math.PI); // model was exported upside down
      geometry.computeVertexNormals();
      geometry.center();
      geometry.computeBoundingSphere();
      var r = geometry.boundingSphere.radius;

      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0xffffff);
      scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b4a8, 1.6));
      var key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(1, 1.4, 1.2);
      scene.add(key);
      var fill = new THREE.DirectionalLight(0xffffff, 0.6);
      fill.position.set(-1.2, 0.4, -0.8);
      scene.add(fill);

      scene.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xaeb3bb, roughness: 0.5, metalness: 0.1 })));

      var camera = new THREE.PerspectiveCamera(35, 1, r / 100, r * 100);
      camera.position.set(r * 1.6, r * 1.05, r * 1.95);

      var renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      el.appendChild(renderer.domElement);

      var controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 1.2;
      controls.minDistance = r * 0.8;
      controls.maxDistance = r * 6;
      controls.addEventListener('start', function () { controls.autoRotate = false; });

      function resize() {
        var w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      new ResizeObserver(resize).observe(el);
      resize();

      renderer.setAnimationLoop(function () {
        controls.update();
        renderer.render(scene, camera);
      });

      el.querySelectorAll('.viewer-poster, .viewer-btn').forEach(function (n) { n.remove(); });
      var hint = document.createElement('span');
      hint.className = 'viewer-hint';
      hint.textContent = 'Drag to rotate · scroll or pinch to zoom';
      el.appendChild(hint);
    } catch (err) {
      console.error(err);
      btn.disabled = false;
      btn.textContent = 'Could not load the model. Try again';
    }
  });
});
