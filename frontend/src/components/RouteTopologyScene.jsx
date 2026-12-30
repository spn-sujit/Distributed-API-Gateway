import { useEffect, useRef } from 'react';

export default function RouteTopologyScene() {
  const hostRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let frameId;
    let resizeObserver;
    let intersectionObserver;
    let visibilityHandler;
    let isInView = false;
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
      scene.add(new THREE.AmbientLight(0xfff5f0, 2));

      const keyLight = new THREE.PointLight(0xb9df4e, 22, 12);
      keyLight.position.set(-2, 2.5, 3.2);
      scene.add(keyLight);

      const hub = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 40, 32),
        new THREE.MeshStandardMaterial({
          color: 0x53643b,
          emissive: 0x25321a,
          emissiveIntensity: 0.9,
          metalness: 0.36,
          roughness: 0.26,
          transparent: true,
          opacity: 0.92,
        }),
      );
      topology.add(hub);

      const wireSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.78, 28, 20),
        new THREE.MeshBasicMaterial({ color: 0xc6e98a, wireframe: true, transparent: true, opacity: 0.2 }),
      );
      topology.add(wireSphere);

      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(1.1, 0.008, 8, 100),
        new THREE.MeshBasicMaterial({ color: 0xb9df4e, transparent: true, opacity: 0.34 }),
      );
      orbit.rotation.set(0.85, 0.32, 0.2);
      topology.add(orbit);

      const routes = [
        { point: new THREE.Vector3(-2.05, 0.43, -0.28), color: 0xb9df4e, lift: 0.26 },
        { point: new THREE.Vector3(1.95, 0.82, 0.18), color: 0x8bb65b, lift: -0.2 },
        { point: new THREE.Vector3(1.95, -0.9, -0.16), color: 0x5ba990, lift: 0.18 },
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
          new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.56 }),
        );
        topology.add(line);

        const node = new THREE.Mesh(
          new THREE.SphereGeometry(0.115, 24, 18),
          new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.64, roughness: 0.28, metalness: 0.2 }),
        );
        node.position.copy(point);
        topology.add(node);

        for (let index = 0; index < 2; index += 1) {
          const traveller = new THREE.Mesh(
            new THREE.SphereGeometry(0.035, 12, 10),
            new THREE.MeshBasicMaterial({ color: 0xe5f3b7 }),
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
          if (document.hidden || !host.isConnected || host.getBoundingClientRect().width === 0) {
            frameId = undefined;
            return;
          }
          draw();
          frameId = window.requestAnimationFrame(animate);
        };
        const startAnimation = () => {
          if (frameId === undefined) frameId = window.requestAnimationFrame(animate);
        };
        const stopAnimation = () => {
          if (frameId !== undefined) window.cancelAnimationFrame(frameId);
          frameId = undefined;
        };
        if (typeof IntersectionObserver === 'undefined') {
          isInView = true;
          startAnimation();
        } else {
          intersectionObserver = new IntersectionObserver(([entry]) => {
            isInView = entry.isIntersecting;
            if (isInView && !document.hidden) startAnimation();
            else stopAnimation();
          }, { threshold: 0.05 });
          intersectionObserver.observe(host);
        }
        visibilityHandler = () => {
          if (document.hidden) stopAnimation();
          else if (isInView) startAnimation();
        };
        document.addEventListener('visibilitychange', visibilityHandler);
      }
    }).catch(() => {
      // The CSS topology stage remains visible when WebGL or the 3D module is unavailable.
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      if (visibilityHandler) document.removeEventListener('visibilitychange', visibilityHandler);
      disposeScene();
    };
  }, []);

  return <div ref={hostRef} className="absolute inset-0" aria-hidden="true" />;
}
