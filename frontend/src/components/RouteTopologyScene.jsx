import { useEffect, useRef } from 'react';

export default function RouteTopologyScene() {
  const hostRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let frameId;
    let resizeObserver;
    let disposeScene = () => {};

    import('three').then((THREE) => {
      const host = hostRef.current;
      if (cancelled || !host) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
      } catch {
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 30);
      camera.position.set(0, 0, 7.2);

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute('aria-hidden', 'true');
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      host.appendChild(renderer.domElement);

      const topology = new THREE.Group();
      scene.add(topology);
      scene.add(new THREE.AmbientLight(0xfff7f9, 2.15));

      const keyLight = new THREE.PointLight(0x7770ff, 22, 12);
      keyLight.position.set(-2, 2.5, 3.2);
      scene.add(keyLight);

      const hub = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 40, 32),
        new THREE.MeshStandardMaterial({
          color: 0x4f46e5,
          emissive: 0x2820a5,
          emissiveIntensity: 1.05,
          metalness: 0.28,
          roughness: 0.22,
          transparent: true,
          opacity: 0.92,
        }),
      );
      topology.add(hub);

      const wireSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.78, 28, 20),
        new THREE.MeshBasicMaterial({ color: 0x9993ff, wireframe: true, transparent: true, opacity: 0.17 }),
      );
      topology.add(wireSphere);

      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(1.1, 0.008, 8, 100),
        new THREE.MeshBasicMaterial({ color: 0x8d88ff, transparent: true, opacity: 0.22 }),
      );
      orbit.rotation.set(0.85, 0.32, 0.2);
      topology.add(orbit);

      const routes = [
        { point: new THREE.Vector3(-2.05, 0.43, -0.28), color: 0x4f46e5, lift: 0.26 },
        { point: new THREE.Vector3(1.95, 0.82, 0.18), color: 0x4338ca, lift: -0.2 },
        { point: new THREE.Vector3(1.95, -0.9, -0.16), color: 0x16836a, lift: 0.18 },
      ];

      const travellers = [];
      routes.forEach(({ point, color, lift }, routeIndex) => {
        const curve = new THREE.CatmullRomCurve3([
          point,
          new THREE.Vector3(point.x * 0.56, point.y * 0.56 + lift, 0.32),
          new THREE.Vector3(0, 0, 0),
        ]);
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(56)),
          new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.5 }),
        );
        topology.add(line);

        const node = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 20, 16),
          new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8, roughness: 0.3 }),
        );
        node.position.copy(point);
        topology.add(node);

        for (let index = 0; index < 2; index += 1) {
          const traveller = new THREE.Mesh(
            new THREE.SphereGeometry(0.035, 10, 8),
            new THREE.MeshBasicMaterial({ color: 0x4f46e5 }),
          );
          topology.add(traveller);
          travellers.push({ mesh: traveller, curve, offset: index * 0.48 + routeIndex * 0.11 });
        }
      });

      topology.rotation.set(0.12, -0.18, -0.04);
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const clock = new THREE.Clock();

      const draw = () => {
        const elapsed = clock.getElapsedTime();
        if (!prefersReducedMotion) {
          topology.rotation.y = -0.18 + Math.sin(elapsed * 0.22) * 0.16;
          topology.rotation.x = 0.12 + Math.cos(elapsed * 0.18) * 0.035;
        }
        travellers.forEach(({ mesh, curve, offset }) => {
          mesh.position.copy(curve.getPoint((elapsed * 0.13 + offset) % 1));
        });
        renderer.render(scene, camera);
      };

      const resize = () => {
        const { width, height } = host.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        draw();
      };

      disposeScene = () => {
        topology.traverse((object) => {
          object.geometry?.dispose();
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material?.dispose();
        });
        renderer.dispose();
        renderer.domElement.remove();
      };

      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      resize();

      if (!prefersReducedMotion) {
        const animate = () => {
          draw();
          frameId = window.requestAnimationFrame(animate);
        };
        frameId = window.requestAnimationFrame(animate);
      }
    }).catch(() => {
      // The CSS topology stage remains visible when WebGL or the 3D module is unavailable.
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      disposeScene();
    };
  }, []);

  return <div ref={hostRef} className="absolute inset-0" aria-hidden="true" />;
}
