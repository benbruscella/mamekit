/**
 * Phosphor glow and persistence for the cabinet glass: MAMEKIT's own
 * presentation (ARCHITECTURE.md section 8), the same for every board.
 *
 * The native emulated frame (`frame`) is never altered — save-state thumbnails
 * and browser QA still read the exact generated pixels. Glow is applied purely
 * when presenting onto the visible display canvas:
 *
 * - On a vector display (`vector: true`): real XY CRT monitors excite P31/P7
 *   phosphors that bloom around bright beam paths and decay exponentially over
 *   several frames, giving ships, shots, and explosions authentic trails.
 * - On a raster CRT (`vector: false`): adds subtle phosphor halation (bright
 *   pixels gently bleeding into neighbouring scanlines) and a soft curved-glass
 *   corner vignette.
 */
/**
 * Pure sizing parameters for a presentation canvas of `width × height`.
 * Scaling blur radii proportionally keeps the glow consistent across 1× and
 * Retina canvases and across small and full-screen cabinets.
 */
export function computeGlowParams(width, height, vector) {
    const span = Math.max(120, Math.min(width, height));
    if (vector) {
        return {
            decayAlpha: 0.28,
            innerBlurPx: Math.max(1.5, Math.min(6, span * 0.007)),
            outerBlurPx: Math.max(4, Math.min(18, span * 0.022)),
            innerAlpha: 0.65,
            outerAlpha: 0.36,
            vignetteAlpha: 0.28,
        };
    }
    return {
        decayAlpha: 1,
        innerBlurPx: Math.max(1.5, Math.min(5, span * 0.006)),
        outerBlurPx: Math.max(4, Math.min(14, span * 0.016)),
        innerAlpha: 0.24,
        outerAlpha: 0.14,
        vignetteAlpha: 0.22,
    };
}
/**
 * Stateful phosphor persistence + bloom presenter for one display canvas.
 * Created once by the shell; zero allocations per frame once sized.
 */
export class ScreenGlow {
    createSurface;
    persistence = null;
    persistenceCtx = null;
    vignette = null;
    vignetteWidth = 0;
    vignetteHeight = 0;
    vignetteAlpha = 0;
    seeded = false;
    constructor(createSurface) {
        this.createSurface = createSurface ?? ((width, height) => {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            return canvas;
        });
    }
    /** Clear accumulated vector phosphor trails (on reset, rewind, or mode toggle). */
    clear() {
        this.seeded = false;
        if (this.persistence && this.persistenceCtx) {
            this.persistenceCtx.save();
            this.persistenceCtx.globalCompositeOperation = 'source-over';
            this.persistenceCtx.globalAlpha = 1;
            this.persistenceCtx.fillStyle = '#000';
            this.persistenceCtx.fillRect(0, 0, this.persistence.width, this.persistence.height);
            this.persistenceCtx.restore();
        }
    }
    ensurePersistence(width, height) {
        if (!this.persistence || this.persistence.width !== width || this.persistence.height !== height) {
            this.persistence = this.createSurface(width, height);
            this.persistenceCtx = this.persistence.getContext('2d');
            this.seeded = false;
        }
        return this.persistenceCtx;
    }
    ensureVignette(ctx, width, height, alpha) {
        if (typeof ctx.createRadialGradient !== 'function' || alpha <= 0)
            return null;
        if (this.vignette && this.vignetteWidth === width && this.vignetteHeight === height && this.vignetteAlpha === alpha) {
            return this.vignette;
        }
        const cx = width / 2;
        const cy = height / 2;
        const inner = Math.min(cx, cy) * 0.62;
        const outer = Math.hypot(cx, cy);
        const gradient = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
        gradient.addColorStop(0, 'rgba(0,0,0,0)');
        gradient.addColorStop(0.75, `rgba(0,0,0,${(alpha * 0.25).toFixed(3)})`);
        gradient.addColorStop(1, `rgba(0,0,0,${alpha.toFixed(3)})`);
        this.vignette = gradient;
        this.vignetteWidth = width;
        this.vignetteHeight = height;
        this.vignetteAlpha = alpha;
        return gradient;
    }
    /**
     * Present a vector frame with authentic phosphor decay trails and dual-stage
     * additive bloom onto `ctx` (sized `width × height`).
     */
    presentVector(ctx, source, width, height) {
        const params = computeGlowParams(width, height, true);
        const trailCtx = this.ensurePersistence(width, height);
        const drawSource = trailCtx && this.persistence ? this.persistence : source;
        if (trailCtx && this.persistence) {
            trailCtx.save();
            trailCtx.globalCompositeOperation = 'source-over';
            trailCtx.globalAlpha = 1;
            trailCtx.fillStyle = this.seeded ? `rgba(0,0,0,${params.decayAlpha})` : '#000';
            trailCtx.fillRect(0, 0, width, height);
            trailCtx.globalCompositeOperation = 'lighter';
            trailCtx.imageSmoothingEnabled = true;
            trailCtx.drawImage(source, 0, 0, width, height);
            trailCtx.restore();
            this.seeded = true;
        }
        // Crisp phosphor base
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.imageSmoothingEnabled = true;
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(drawSource, 0, 0, width, height);
        // Dual-pass additive phosphor bloom (tight core + wide atmospheric halo)
        ctx.globalCompositeOperation = 'lighter';
        if ('filter' in ctx) {
            ctx.filter = `blur(${params.innerBlurPx.toFixed(2)}px)`;
            ctx.globalAlpha = params.innerAlpha;
            ctx.drawImage(drawSource, 0, 0, width, height);
            ctx.filter = `blur(${params.outerBlurPx.toFixed(2)}px)`;
            ctx.globalAlpha = params.outerAlpha;
            ctx.drawImage(drawSource, 0, 0, width, height);
            ctx.filter = 'none';
        }
        else {
            ctx.globalAlpha = params.innerAlpha * 0.5;
            ctx.drawImage(drawSource, 0, 0, width, height);
        }
        // Subtle dark glass vignette
        const vignette = this.ensureVignette(ctx, width, height, params.vignetteAlpha);
        if (vignette) {
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
            ctx.fillStyle = vignette;
            ctx.fillRect(0, 0, width, height);
        }
        ctx.restore();
    }
    /**
     * Layer subtle CRT phosphor halation and glass vignette on top of an already
     * blitted raster frame (with or without scanline gaps).
     */
    applyRasterGlow(ctx, source, width, height) {
        const params = computeGlowParams(width, height, false);
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.globalCompositeOperation = 'lighter';
        if ('filter' in ctx) {
            ctx.filter = `blur(${params.innerBlurPx.toFixed(2)}px)`;
            ctx.globalAlpha = params.innerAlpha;
            ctx.drawImage(source, 0, 0, width, height);
            ctx.filter = `blur(${params.outerBlurPx.toFixed(2)}px)`;
            ctx.globalAlpha = params.outerAlpha;
            ctx.drawImage(source, 0, 0, width, height);
            ctx.filter = 'none';
        }
        else {
            ctx.globalAlpha = params.innerAlpha * 0.4;
            ctx.drawImage(source, 0, 0, width, height);
        }
        const vignette = this.ensureVignette(ctx, width, height, params.vignetteAlpha);
        if (vignette) {
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
            ctx.fillStyle = vignette;
            ctx.fillRect(0, 0, width, height);
        }
        ctx.restore();
    }
}
