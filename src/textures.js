(function (global) {
  'use strict';

  const faceImages = {};

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function makeCanvasTex(scene, key, w, h, drawFn, forceUpdate = false) {
    if (scene.textures.exists(key)) {
      if (!forceUpdate) return;
      const tex = scene.textures.get(key);
      const ctx = tex.getContext();
      ctx.clearRect(0, 0, w, h);
      drawFn(ctx, w, h);
      tex.refresh();
      return;
    }
    const tex = scene.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, w, h);
    drawFn(ctx, w, h);
    tex.refresh();
  }

  function loadFaceImage(faceId, src) {
    return new Promise((resolve) => {
      if (!src) {
        delete faceImages[faceId];
        resolve(false);
        return;
      }
      const img = new Image();
      img.onload = () => {
        faceImages[faceId] = img;
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = src;
    });
  }

  /* =====================================================================
     SHARED PORTRAIT RENDERER (Vertical Oval Crop + Transparent Cutout Heads)
  ===================================================================== */
  function drawProceduralFace(ctx, cx, cy, r, faceId, isArab = false) {
    const s = r / 24.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);

    if (faceImages[faceId]) {
      const img = faceImages[faceId];
      if (faceId === 'custom') {
        // User-uploaded portrait cropped as a vertical oval (tall axis vertical)
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(0, -1, 21.5, 28, 0, 0, Math.PI * 2);
        ctx.clip();
        const iw = img.naturalWidth || img.width || 128;
        const ih = img.naturalHeight || img.height || 172;
        const targetRatio = 43 / 56;
        let sx = 0, sy = 0, sw = iw, sh = ih;
        if (iw / ih > targetRatio) {
          sw = ih * targetRatio;
          sx = (iw - sw) * 0.5;
        } else {
          sh = iw / targetRatio;
          sy = (ih - sh) * 0.45;
        }
        ctx.drawImage(img, sx, sy, sw, sh, -22, -29.5, 44, 57);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, -1, 21.5, 28, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Isolated transparent portrait bust matching natural 3/4 silhouette
        ctx.save();
        if (isArab) {
          ctx.beginPath();
          ctx.ellipse(0, 0, 20.5, 25.5, 0, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, -23, -27, 46, 55);
        } else {
          ctx.drawImage(img, -27.5, -34, 55, 66);
        }
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    // Back ear silhouette
    ctx.fillStyle = faceId === 'elliot' ? '#dfc4a9' : '#f5c469';
    ctx.beginPath();
    ctx.arc(-22, 3, 5.2, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted Head Base
    const skinGrad = ctx.createRadialGradient(5, -6, 3, 0, 0, 26);
    if (faceId === 'elliot') {
      skinGrad.addColorStop(0, '#f5e4d3');
      skinGrad.addColorStop(1, '#d7baa1');
    } else if (faceId === 'snowden') {
      skinGrad.addColorStop(0, '#fee8d6');
      skinGrad.addColorStop(1, '#e6be9a');
    } else {
      skinGrad.addColorStop(0, '#fef08a');
      skinGrad.addColorStop(0.55, '#fde68a');
      skinGrad.addColorStop(1, '#f3c15a');
    }
    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 24.5, 0, Math.PI * 2);
    ctx.fill();

    if (faceId === 'elliot') {
      // Dark messy Mr. Robot hair (skip full top hair if draped in ghutra/arab)
      if (!isArab) {
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.arc(-2, -9, 24, Math.PI * 0.9, Math.PI * 2.12);
        ctx.lineTo(24, -7);
        ctx.lineTo(15, -13);
        ctx.lineTo(7, -8);
        ctx.lineTo(-2, -14);
        ctx.lineTo(-14, -8);
        ctx.closePath();
        ctx.fill();
      }
      // Tired under-eye shading & deep dark intense eyes
      ctx.fillStyle = 'rgba(100, 62, 78, 0.28)';
      ctx.beginPath();
      ctx.ellipse(9, 2, 7, 4.5, 0, 0, Math.PI);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      roundRectPath(ctx, 3, -5, 11.5, 9.5, 4.5);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(10.2, -0.5, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(11.3, -2, 1.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(2, -9);
      ctx.lineTo(16, -8);
      ctx.stroke();

      // Serious flat mouth
      ctx.strokeStyle = '#6b4f4b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(4, 11);
      ctx.lineTo(13, 10.5);
      ctx.stroke();
    } else if (faceId === 'snowden') {
      // Swept light-brown hair
      if (!isArab) {
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.arc(-2, -9, 24, Math.PI * 0.92, Math.PI * 2.08);
        ctx.quadraticCurveTo(22, -18, 25, -8);
        ctx.quadraticCurveTo(5, -16, -22, -6);
        ctx.closePath();
        ctx.fill();
      }
      // Subtle trimmed goatee & jawline stubble
      ctx.fillStyle = 'rgba(146, 64, 14, 0.45)';
      ctx.beginPath();
      ctx.arc(4, 9, 13, 0.25, Math.PI * 0.85);
      ctx.fill();

      // Calm alert eyes
      ctx.fillStyle = '#ffffff';
      roundRectPath(ctx, 2.5, -5.5, 11, 10.5, 4.5);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(9.5, -0.3, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(10.8, -1.8, 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Signature thin rectangular rimless glasses
      ctx.fillStyle = 'rgba(226, 232, 240, 0.24)';
      roundRectPath(ctx, 0.5, -8.5, 16, 12.5, 3);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-20, -3.5);
      ctx.lineTo(0.5, -3.5);
      ctx.stroke();

      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(2, -11);
      ctx.lineTo(15, -10);
      ctx.stroke();
    } else {
      // REDESIGNED CHARMING DEFAULT COURIER FACE
      // Warm cheek glow
      ctx.fillStyle = 'rgba(249, 115, 22, 0.20)';
      ctx.beginPath();
      ctx.ellipse(9, 7, 6.5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Layered stylish dark swoop hair + highlight
      if (!isArab) {
        ctx.fillStyle = '#1f1d2b';
        ctx.beginPath();
        ctx.arc(-3, -9, 24.5, Math.PI * 0.9, Math.PI * 2.1);
        ctx.quadraticCurveTo(22, -20, 27, -7);
        ctx.quadraticCurveTo(7, -16, -22, -5);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#474363';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(-1, -13, 18, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }

      // Expressive Eyes + Dual Catchlights
      ctx.fillStyle = '#ffffff';
      roundRectPath(ctx, 3, -6.5, 11.5, 12.5, 5.5);
      ctx.fill();
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(10.2, -0.4, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(11.6, -2.3, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(8.7, 1.3, 0.9, 0, Math.PI * 2);
      ctx.fill();

      // Confident brow & cheerful courier grin
      ctx.strokeStyle = '#1f1d2b';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(3, -11.5);
      ctx.lineTo(15.5, -9.5);
      ctx.stroke();

      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(8, 8.5, 5.5, 0.12, Math.PI * 0.72);
      ctx.stroke();

      // Sleek cyber-postal headset mic dot
      if (!isArab) {
        ctx.fillStyle = '#27272a';
        ctx.beginPath();
        ctx.arc(-18, 3, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(-18, 3, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  const OUTFIT_STYLES = {
    default: {
      kind: 'blazer',
      top: '#fb923c', mid: '#f97316', bot: '#c2410c', stroke: '#7c2d12',
      sleeve: '#fb923c', backArm: '#c2410c', lapel: '#1e1b2e',
      tie: '#be123c', badge: '#fbbf24', stripe: '#f97316', satchel: true
    },
    snowden: {
      kind: 'suit_id',
      top: '#3b82f6', mid: '#2563eb', bot: '#1e3a8a', stroke: '#172554',
      sleeve: '#2563eb', backArm: '#1e3a8a', lapel: '#0f172a',
      tie: '#991b1b', badge: '#e2e8f0', stripe: '#60a5fa', satchel: false
    },
    elliot: {
      kind: 'hoodie',
      top: '#27272a', mid: '#18181b', bot: '#09090b', stroke: '#3f3f46',
      sleeve: '#27272a', backArm: '#18181b', lapel: '#18181b',
      tie: '#10b981', badge: '#34d399', stripe: '#10b981', satchel: false
    },
    anonymous: {
      kind: 'cloak',
      top: '#5b21b6', mid: '#3b0764', bot: '#1e1b4b', stroke: '#a855f7',
      sleeve: '#4c1d95', backArm: '#2e1065', lapel: '#1e1b4b',
      tie: '#fbbf24', badge: '#f59e0b', stripe: '#c084fc', satchel: false
    },
    elon: {
      kind: 'bomber',
      top: '#334155', mid: '#1e293b', bot: '#0f172a', stroke: '#64748b',
      sleeve: '#334155', backArm: '#1e293b', lapel: '#0f172a',
      tie: '#e11d48', badge: '#f8fafc', stripe: '#fb7185', satchel: false
    },
    jensen: {
      kind: 'leather',
      top: '#27272a', mid: '#18181b', bot: '#09090b', stroke: '#52525b',
      sleeve: '#18181b', backArm: '#09090b', lapel: '#18181b',
      tie: '#4ade80', badge: '#4ade80', stripe: '#22c55e', satchel: false
    },
    custom: {
      kind: 'blazer',
      top: '#f59e0b', mid: '#d97706', bot: '#92400e', stroke: '#78350f',
      sleeve: '#f59e0b', backArm: '#b45309', lapel: '#134e4a',
      tie: '#0d9488', badge: '#fef3c7', stripe: '#fbbf24', satchel: true
    }
  };

  function getOutfitConfig(faceId, variant) {
    const base = OUTFIT_STYLES[faceId] || OUTFIT_STYLES.default;
    if (variant === 'https') {
      return {
        ...base,
        top: '#10b981', mid: '#059669', bot: '#065f46', stroke: '#064e3b',
        sleeve: '#10b981', backArm: '#047857', tie: '#fbbf24', badge: '#34d399', stripe: '#34d399'
      };
    }
    if (variant === 'crown') {
      return {
        ...base,
        top: '#a855f7', mid: '#7e22ce', bot: '#581c87', stroke: '#3b0764',
        sleeve: '#a855f7', backArm: '#7e22ce', stripe: '#e879f9'
      };
    }
    return base;
  }

  /* =====================================================================
     3X SUPERSAMPLED COURIER (144x192 -> displayed @ 0.36 = 52x69 world px)
     Unique Character Outfits + Bright White Trousers + Arab VPN Mode!
  ===================================================================== */
  function drawCourier3x(ctx, w, h, variant, pose, faceId) {
    const cx = w * 0.5;
    const by = h - 9;

    const phaseMap = {
      idle:  { leg: 0,   arm: 0,   bob: 0,  tilt: 0 },
      walk0: { leg: 17,  arm: -13, bob: -3, tilt: 0.045 },
      walk1: { leg: 6,   arm: -4,  bob: 1,  tilt: 0.02 },
      walk2: { leg: -17, arm: 13,  bob: -3, tilt: 0.045 },
      walk3: { leg: -6,  arm: 4,   bob: 1,  tilt: 0.02 },
      jump:  { leg: 12,  arm: -16, bob: -6, tilt: 0.06 }
    };
    const m = phaseMap[pose] || phaseMap.idle;
    const outfit = getOutfitConfig(faceId, variant);

    ctx.save();
    ctx.translate(cx, by);
    ctx.rotate(m.tilt);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (variant === 'arab') {
      // Soft Violet VPN Aura
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.78)';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.ellipse(0, -82, 50, 78, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Leather Sandals
      ctx.fillStyle = '#78350f';
      roundRectPath(ctx, -20 + m.leg * 0.5, -13, 17, 11, 5);
      ctx.fill();
      roundRectPath(ctx, 3 - m.leg * 0.5, -13, 17, 11, 5);
      ctx.fill();

      // Crisp Flowing Ivory Thobe / Dishdasha
      const thobeGrad = ctx.createLinearGradient(-32, -100, 32, -10);
      thobeGrad.addColorStop(0, '#ffffff');
      thobeGrad.addColorStop(1, '#e2e8f0');
      ctx.fillStyle = thobeGrad;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-24, -104 + m.bob);
      ctx.quadraticCurveTo(-30, -52, -35 + (m.leg > 0 ? -3 : 3), -9);
      ctx.quadraticCurveTo(0, -4, 35 + (m.leg < 0 ? 3 : -3), -9);
      ctx.quadraticCurveTo(30, -52, 24, -104 + m.bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Golden Chest Embroidery & Tassel
      ctx.fillStyle = '#f59e0b';
      roundRectPath(ctx, -4.5, -103 + m.bob, 9, 38, 4.5);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -61 + m.bob, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Sleeves
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      roundRectPath(ctx, -30 + m.arm * 0.4, -98 + m.bob, 14, 38, 7);
      ctx.fill();
      ctx.stroke();

      // Red & White Draped Ghutra / Keffiyeh
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-31, -128 + m.bob);
      ctx.quadraticCurveTo(-40, -96 + m.bob, -36, -64 + m.bob);
      ctx.lineTo(36, -64 + m.bob);
      ctx.quadraticCurveTo(40, -96 + m.bob, 31, -128 + m.bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(225, 29, 72, 0.55)';
      for (let ky = -118 + m.bob; ky <= -72 + m.bob; ky += 10) {
        ctx.fillRect(-28, ky, 56, 3);
      }

      // Selected Face tucked inside Ghutra!
      if (faceId === 'default' && !faceImages.default) {
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(0, -118 + m.bob, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#292524';
        ctx.beginPath();
        ctx.arc(0, -115 + m.bob, 23, 0.25, Math.PI - 0.25);
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(0, -120 + m.bob, 19.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#292524';
        roundRectPath(ctx, -6, -106 + m.bob, 15, 3.5, 1.5);
        ctx.fill();
      } else {
        drawProceduralFace(ctx, 0, -119 + m.bob, 22, faceId, true);
      }

      // Sleek Aviator Sunglasses (slightly translucent on custom faces so expression shows)
      const isCustomFace = faceId !== 'default' || !!faceImages[faceId];
      ctx.fillStyle = isCustomFace ? 'rgba(9, 9, 11, 0.72)' : '#09090b';
      roundRectPath(ctx, -13, -127 + m.bob, 16, 11, 4);
      ctx.fill();
      roundRectPath(ctx, 6, -127 + m.bob, 16, 11, 4);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.fillRect(2, -124 + m.bob, 5, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(-10, -125 + m.bob, 6, 2.2);
      ctx.fillRect(9, -125 + m.bob, 6, 2.2);

      // Crown & Black-Gold Agal
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -132 + m.bob, 25, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#18181b';
      roundRectPath(ctx, -28, -144 + m.bob, 56, 12, 6);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-25, -140 + m.bob, 50, 3);
    } else {
      const isHttps = variant === 'https';
      const isCrown = variant === 'crown';

      // HTTPS Emerald Shield Aura
      if (isHttps) {
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, -82, 48, 76, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Back Arm
      ctx.fillStyle = outfit.backArm;
      roundRectPath(ctx, -25 - m.arm * 0.65, -94 + m.bob, 12, 36, 6);
      ctx.fill();

      // HIGH-CONTRAST WHITE / LIGHT TROUSERS (Back leg slightly shaded cool silver, Front leg crisp bright white!)
      // Back Leg
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.8;
      roundRectPath(ctx, -16 + m.leg, -47, 13.5, 39, 6);
      ctx.fill();
      ctx.stroke();

      // Back Shoe
      ctx.fillStyle = '#1e293b';
      roundRectPath(ctx, -18 + m.leg, -14, 21, 13, 6);
      ctx.fill();
      ctx.fillStyle = outfit.stripe;
      ctx.fillRect(-16 + m.leg, -5, 18, 3.2);

      // Front Leg (Bright Pure White for unmistakable running leg visibility)
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.0;
      roundRectPath(ctx, 2 - m.leg, -47, 14, 39, 6);
      ctx.fill();
      ctx.stroke();

      // Subtle trouser crease highlight
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(9 - m.leg, -42);
      ctx.lineTo(9 - m.leg, -16);
      ctx.stroke();

      // Front Shoe
      ctx.fillStyle = '#0f172a';
      roundRectPath(ctx, 1 - m.leg, -14, 22, 13, 6);
      ctx.fill();
      ctx.fillStyle = outfit.stripe;
      ctx.fillRect(3 - m.leg, -5, 19, 3.4);

      // TAILORED UNIQUE CHARACTER TORSO / JACKET
      const coatGrad = ctx.createLinearGradient(-24, -104 + m.bob, 24, -36 + m.bob);
      coatGrad.addColorStop(0, outfit.top);
      coatGrad.addColorStop(0.55, outfit.mid);
      coatGrad.addColorStop(1, outfit.bot);

      ctx.fillStyle = coatGrad;
      ctx.strokeStyle = outfit.stroke;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-22, -102 + m.bob);
      ctx.lineTo(22, -102 + m.bob);
      ctx.quadraticCurveTo(26, -65 + m.bob, 24, -38 + m.bob);
      ctx.quadraticCurveTo(0, -34 + m.bob, -24, -38 + m.bob);
      ctx.quadraticCurveTo(-26, -65 + m.bob, -22, -102 + m.bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (outfit.kind === 'hoodie') {
        // Elliot: Zip-up Hoodie + Resting Hood Collar + Minimal Terminal Badge
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = '#52525b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, -102 + m.bob, 23, 0, Math.PI, true);
        ctx.fill();
        ctx.stroke();

        // Center silver zipper & hoodie strings
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(1, -101 + m.bob);
        ctx.lineTo(1, -39 + m.bob);
        ctx.stroke();

        ctx.strokeStyle = '#e4e4e7';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-5, -100 + m.bob); ctx.lineTo(-6, -80 + m.bob);
        ctx.moveTo(7, -100 + m.bob); ctx.lineTo(8, -80 + m.bob);
        ctx.stroke();

        // Neon terminal crest
        ctx.fillStyle = outfit.badge;
        roundRectPath(ctx, -16, -78 + m.bob, 10, 7, 2.5);
        ctx.fill();
      } else if (outfit.kind === 'leather') {
        // Jensen Huang: Black Leather Moto Jacket + Asymmetric Silver Zipper + Neon Green Strip
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.moveTo(-16, -102 + m.bob);
        ctx.lineTo(-2, -78 + m.bob);
        ctx.lineTo(-19, -76 + m.bob);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(17, -102 + m.bob);
        ctx.lineTo(5, -78 + m.bob);
        ctx.lineTo(20, -76 + m.bob);
        ctx.closePath();
        ctx.fill();

        // Crisp dark tee V-neck + leather sheen + diagonal silver zip
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.moveTo(-9, -102 + m.bob);
        ctx.lineTo(10, -102 + m.bob);
        ctx.lineTo(1, -80 + m.bob);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-4, -99 + m.bob);
        ctx.lineTo(14, -42 + m.bob);
        ctx.stroke();

        // Signature bright GPU-green chest badge & pocket trim
        ctx.fillStyle = outfit.badge;
        roundRectPath(ctx, -17, -71 + m.bob, 11, 5, 2.5);
        ctx.fill();
      } else if (outfit.kind === 'bomber') {
        // Elon Musk: Space-Tech Aero Jacket + White Chest Stripes + Orbital Badge
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-21, -76 + m.bob, 42, 4.5);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-21, -69 + m.bob, 42, 2.5);

        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(1, -102 + m.bob);
        ctx.lineTo(1, -39 + m.bob);
        ctx.stroke();

        // Mission Delta Emblem
        ctx.fillStyle = outfit.tie;
        ctx.beginPath();
        ctx.moveTo(-12, -88 + m.bob);
        ctx.lineTo(-5, -80 + m.bob);
        ctx.lineTo(-19, -80 + m.bob);
        ctx.closePath();
        ctx.fill();
      } else if (outfit.kind === 'cloak') {
        // Anonymous: Cyber Cloak-Trench + Luminous Violet Trim & Gold Clasp
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-18, -101 + m.bob);
        ctx.lineTo(0, -64 + m.bob);
        ctx.lineTo(18, -101 + m.bob);
        ctx.stroke();

        ctx.fillStyle = '#110b22';
        ctx.beginPath();
        ctx.moveTo(-13, -102 + m.bob);
        ctx.lineTo(13, -102 + m.bob);
        ctx.lineTo(0, -68 + m.bob);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = outfit.badge;
        ctx.beginPath();
        ctx.arc(0, -78 + m.bob, 5.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Classic Courier Blazer / Snowden Formal Suit + Shirt + Tie
        ctx.fillStyle = outfit.lapel;
        ctx.beginPath();
        ctx.moveTo(-14, -102 + m.bob);
        ctx.lineTo(-4, -74 + m.bob);
        ctx.lineTo(-18, -76 + m.bob);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(15, -102 + m.bob);
        ctx.lineTo(5, -74 + m.bob);
        ctx.lineTo(19, -76 + m.bob);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(-10, -102 + m.bob);
        ctx.lineTo(11, -102 + m.bob);
        ctx.lineTo(1, -76 + m.bob);
        ctx.closePath();
        ctx.fill();

        const tieTilt = pose === 'idle' ? 0 : -6;
        ctx.fillStyle = outfit.tie;
        ctx.beginPath();
        ctx.moveTo(-2, -96 + m.bob);
        ctx.lineTo(4, -96 + m.bob);
        ctx.lineTo(5.5 + tieTilt, -58 + m.bob);
        ctx.lineTo(1 + tieTilt, -51 + m.bob);
        ctx.lineTo(-3.5 + tieTilt, -58 + m.bob);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fde047';
        ctx.fillRect(-1.5 + tieTilt * 0.4, -79 + m.bob, 6, 2.5);

        if (outfit.satchel) {
          ctx.strokeStyle = '#18181b';
          ctx.lineWidth = 6.2;
          ctx.beginPath();
          ctx.moveTo(-20, -99 + m.bob);
          ctx.lineTo(19, -46 + m.bob);
          ctx.stroke();
        }
        // Postal Crest or Snowden Security ID Pass
        ctx.fillStyle = outfit.badge;
        roundRectPath(ctx, -18, -73 + m.bob, 10, 7.5, 2.5);
        ctx.fill();
        if (outfit.kind === 'suit_id') {
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(-18, -73 + m.bob, 10, 2.3);
        }
      }

      // Draw Chosen Face Portrait
      drawProceduralFace(ctx, 0, -125 + m.bob, 24.5, faceId, false);

      // Suspicious Free VPN Crown Trap
      if (isCrown) {
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-23, -145 + m.bob);
        ctx.lineTo(-15, -170 + m.bob);
        ctx.lineTo(0, -152 + m.bob);
        ctx.lineTo(15, -170 + m.bob);
        ctx.lineTo(23, -145 + m.bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Front Sleeve & Glowing Carried Envelope
    const sealed = variant === 'https' || variant === 'arab';
    const ex = 13 + m.arm * 0.35;
    const ey = -84 + m.bob;

    ctx.fillStyle = variant === 'arab' ? '#f8fafc' : outfit.sleeve;
    roundRectPath(ctx, 5, -93 + m.bob, 18, 16, 7);
    ctx.fill();

    if (sealed) {
      ctx.fillStyle = variant === 'arab' ? 'rgba(168, 85, 247, 0.32)' : 'rgba(16, 185, 129, 0.36)';
      ctx.beginPath();
      ctx.arc(ex + 19, ey + 13, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = sealed ? '#d1fae5' : '#fef3c7';
    ctx.strokeStyle = sealed ? '#10b981' : '#d97706';
    ctx.lineWidth = 3.5;
    roundRectPath(ctx, ex, ey, 38, 26, 6);
    ctx.fill();
    ctx.stroke();

    if (sealed) {
      ctx.fillStyle = '#10b981';
      roundRectPath(ctx, ex + 12, ey + 7, 14, 12, 3);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(ex + 3, ey + 3);
      ctx.lineTo(ex + 19, ey + 16);
      ctx.lineTo(ex + 35, ey + 3);
      ctx.stroke();
    }

    ctx.restore();
  }

  function generateCourierTextures(scene, faceId = 'default', forceUpdate = false) {
    ['suit', 'https', 'arab', 'crown'].forEach((v) => {
      ['idle', 'walk0', 'walk1', 'walk2', 'walk3', 'jump'].forEach((pose) => {
        makeCanvasTex(
          scene,
          `courier_${v}_${pose}`,
          144,
          192,
          (ctx, w, h) => drawCourier3x(ctx, w, h, v, pose, faceId),
          forceUpdate
        );
      });
    });
  }

  function renderFaceThumb(canvas, faceId) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1c152d';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.5, w * 0.45, h * 0.47, 0, 0, Math.PI * 2);
    ctx.fill();
    drawProceduralFace(ctx, w * 0.5, h * 0.53, w * 0.40, faceId, false);
  }

  function generateAllTextures(scene, initialFaceId = 'default') {
    generateCourierTextures(scene, initialFaceId, false);

    // 2x Hi-Res Cyber-Sleuth Sniffer (120x144)
    [0, 1].forEach((f) => {
      makeCanvasTex(scene, `sniffer_${f}`, 120, 144, (ctx, w, h) => {
        const cx = w * 0.5;
        const bob = f === 0 ? 0 : -4;
        ctx.lineJoin = 'round';
        ctx.fillStyle = '#2d243b';
        ctx.strokeStyle = '#7c699b';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx - 33, h - 3);
        ctx.quadraticCurveTo(cx - 30, h - 62, cx - 22, h - 102 + bob);
        ctx.lineTo(cx + 22, h - 102 + bob);
        ctx.quadraticCurveTo(cx + 30, h - 62, cx + 33, h - 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#181224';
        roundRectPath(ctx, cx - 39, h - 112 + bob, 78, 15, 7.5);
        ctx.fill();
        roundRectPath(ctx, cx - 22, h - 135 + bob, 44, 27, 9);
        ctx.fill();

        ctx.fillStyle = '#fbbf24';
        roundRectPath(ctx, cx + 3, h - 90 + bob, 21, 9, 4.5);
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx + 36, h - 63 + bob, 15, 0, Math.PI * 2);
        ctx.stroke();
      });
    });

    // 3x Armed Online-Shooter Lag Enemy & Matching Dashed True-Position Silhouette (144x156)
    function drawPingEnemy(ctx, w, h, dashed) {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      const legBob = 0;

      if (dashed) {
        ctx.fillStyle = 'rgba(249, 115, 22, 0.13)';
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 3.6;
        ctx.setLineDash([7, 5]);
      } else {
        ctx.fillStyle = '#9f1239';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
      }

      // Striding Combat Boots & Legs
      roundRectPath(ctx, 36, 102, 16, 44, 7);
      ctx.fill(); ctx.stroke();
      roundRectPath(ctx, 64, 102, 16, 44, 7);
      ctx.fill(); ctx.stroke();

      // Armored Tactical Torso
      roundRectPath(ctx, 32, 54, 52, 54, 14);
      ctx.fill(); ctx.stroke();

      // Combat Helmet Head
      roundRectPath(ctx, 36, 12, 46, 42, 16);
      ctx.fill(); ctx.stroke();

      // Tactical Visor Slit
      if (dashed) {
        roundRectPath(ctx, 56, 26, 24, 11, 5);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#fde047';
        roundRectPath(ctx, 56, 26, 24, 11, 5);
        ctx.fill();
      }

      // Extended Arm + Unmistakable Rifle / Blaster Held Forward
      if (!dashed) ctx.fillStyle = '#4c1d95';
      roundRectPath(ctx, 52, 66, 24, 14, 6);
      ctx.fill(); ctx.stroke();

      // Rifle Stock, Receiver, Barrel & Scope
      if (!dashed) ctx.fillStyle = '#18181b';
      roundRectPath(ctx, 54, 58, 76, 16, 5); // main rifle body + barrel
      ctx.fill(); ctx.stroke();
      roundRectPath(ctx, 84, 50, 22, 9, 4);  // upper sight/scope
      ctx.fill(); ctx.stroke();
      roundRectPath(ctx, 72, 72, 11, 16, 4); // grip/mag
      ctx.fill(); ctx.stroke();

      // Glowing Muzzle Tip
      if (!dashed) {
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(132, 66, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(132, 66, 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }

    makeCanvasTex(scene, 'ping_enemy', 144, 156, (ctx, w, h) => drawPingEnemy(ctx, w, h, false));
    makeCanvasTex(scene, 'ping_enemy_dashed', 144, 156, (ctx, w, h) => drawPingEnemy(ctx, w, h, true));

    // 2x Cute Follower Mini-Packets (64x64)
    ['tcp', 'udp'].forEach((m) => {
      makeCanvasTex(scene, `packet_${m}`, 64, 64, (ctx) => {
        ctx.fillStyle = '#fef3c7';
        ctx.strokeStyle = m === 'tcp' ? '#10b981' : '#f97316';
        ctx.lineWidth = 4.5;
        roundRectPath(ctx, 8, 11, 48, 35, 9);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(11, 14);
        ctx.lineTo(32, 30);
        ctx.lineTo(53, 14);
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.arc(22, 33, 3.5, 0, Math.PI * 2);
        ctx.arc(42, 33, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        roundRectPath(ctx, 16, 46, 10, 12, 5);
        ctx.fill();
        roundRectPath(ctx, 38, 46, 10, 12, 5);
        ctx.fill();
      });
    });

    // 2x Golden Data Bit (64x64)
    makeCanvasTex(scene, 'databit', 64, 64, (ctx) => {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
      ctx.beginPath();
      ctx.arc(32, 32, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(32, 7);
      ctx.lineTo(55, 32);
      ctx.lineTo(32, 57);
      ctx.lineTo(9, 32);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 3.5;
      ctx.stroke();
    });

    makeCanvasTex(scene, 'particle_glow', 24, 24, (ctx) => {
      const g = ctx.createRadialGradient(12, 12, 1, 12, 12, 12);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 24, 24);
    });
  }

  global.PacketTextures = {
    generateAllTextures,
    generateCourierTextures,
    loadFaceImage,
    renderFaceThumb
  };
})(window);
