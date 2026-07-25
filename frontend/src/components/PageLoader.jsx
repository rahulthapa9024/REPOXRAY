import { motion, AnimatePresence } from 'framer-motion';

/* ─────────────────────────────────────────────────────────────
   PageLoader
   A full-screen animated loader used in two modes:
     • variant="boot"    – initial app boot / Clerk auth check ("Loading…")
     • variant="prepare" – backend auth handshake ("Preparing your workspace…")

   Drop-in replacement for the plain-text fallbacks in App.jsx.
   Props:
     variant  : 'boot' | 'prepare'
     message  : override the default label (optional)
   ───────────────────────────────────────────────────────────── */

const VARIANTS = {
    boot: {
        primary:   '#A6C8FF',
        secondary: '#5227FF',
        accent:    '#FF9FFC',
        label:     'Loading…',
    },
    prepare: {
        primary:   '#5227FF',
        secondary: '#A6C8FF',
        accent:    '#FF9FFC',
        label:     'Preparing your workspace…',
    },
};

/* ── Animated ring ── */
function SpinRing({ size, border, color, duration, reverse = false, opacity = 1 }) {
    return (
        <motion.span
            animate={{ rotate: reverse ? -360 : 360 }}
            transition={{ duration, repeat: Infinity, ease: 'linear' }}
            style={{
                position:    'absolute',
                width:       size,
                height:      size,
                borderRadius: '50%',
                border:      `${border}px solid transparent`,
                borderTopColor: color,
                opacity,
            }}
        />
    );
}

/* ── Central logo mark ── */
function LogoMark({ primary, secondary }) {
    return (
        <motion.div
            animate={{ scale: [1, 1.06, 1], opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{
                width:        48,
                height:       48,
                borderRadius: 14,
                background:   `linear-gradient(135deg, ${primary}33, ${secondary}55)`,
                border:       `1px solid ${primary}44`,
                display:      'flex',
                alignItems:   'center',
                justifyContent: 'center',
                boxShadow:    `0 0 32px ${primary}44`,
                position:     'relative',
                zIndex:       10,
            }}
        >
            {/* inner hex-ish shape */}
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
                <path
                    d="M13 2L22.5 7.5V18.5L13 24L3.5 18.5V7.5L13 2Z"
                    stroke={primary}
                    strokeWidth="1.5"
                    fill={`${primary}18`}
                />
                <circle cx="13" cy="13" r="3.5" fill={primary} opacity="0.9" />
            </svg>
        </motion.div>
    );
}

/* ── Floating particle ── */
function Particle({ x, y, color, delay, size = 4 }) {
    return (
        <motion.span
            animate={{
                y:       [0, -18, 0],
                opacity: [0, 0.7, 0],
                scale:   [0.8, 1.2, 0.8],
            }}
            transition={{ duration: 2.4 + delay * 0.4, repeat: Infinity, delay, ease: 'easeInOut' }}
            style={{
                position:     'absolute',
                left:         x,
                top:          y,
                width:        size,
                height:       size,
                borderRadius: '50%',
                background:   color,
                filter:       `blur(1px)`,
            }}
        />
    );
}

export default function PageLoader({ variant = 'boot', message }) {
    const cfg   = VARIANTS[variant] ?? VARIANTS.boot;
    const label = message ?? cfg.label;

    const particles = [
        { x: '20%', y: '35%', color: cfg.primary,   delay: 0,    size: 5 },
        { x: '75%', y: '30%', color: cfg.secondary,  delay: 0.6,  size: 4 },
        { x: '55%', y: '65%', color: cfg.accent,     delay: 1.2,  size: 3 },
        { x: '30%', y: '60%', color: cfg.primary,   delay: 0.9,  size: 3 },
        { x: '80%', y: '55%', color: cfg.accent,     delay: 0.3,  size: 5 },
        { x: '10%', y: '50%', color: cfg.secondary,  delay: 1.5,  size: 4 },
    ];

    return (
        <AnimatePresence>
            <motion.main
                key="page-loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                style={{
                    position:        'fixed',
                    inset:           0,
                    display:         'flex',
                    flexDirection:   'column',
                    alignItems:      'center',
                    justifyContent:  'center',
                    backgroundColor: '#020817',   /* slate-950 */
                    overflow:        'hidden',
                    zIndex:          9999,
                }}
            >
                {/* ── ambient blobs ── */}
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                    <motion.div
                        animate={{ scale: [1, 1.15, 1], opacity: [0.07, 0.14, 0.07] }}
                        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                        style={{
                            position:     'absolute',
                            top:          '-20%',
                            left:         '30%',
                            width:        500,
                            height:       500,
                            borderRadius: '50%',
                            background:   cfg.secondary,
                            filter:       'blur(120px)',
                        }}
                    />
                    <motion.div
                        animate={{ scale: [1, 1.2, 1], opacity: [0.05, 0.10, 0.05] }}
                        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                        style={{
                            position:     'absolute',
                            bottom:       '-15%',
                            right:        '20%',
                            width:        400,
                            height:       400,
                            borderRadius: '50%',
                            background:   cfg.accent,
                            filter:       'blur(100px)',
                        }}
                    />
                </div>

                {/* ── floating particles ── */}
                {particles.map((p, i) => <Particle key={i} {...p} />)}

                {/* ── spinner stack ── */}
                <div style={{ position: 'relative', width: 120, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <SpinRing size={120} border={2} color={cfg.primary}   duration={3}   opacity={0.35} />
                    <SpinRing size={96}  border={2} color={cfg.secondary} duration={2.2} reverse opacity={0.5} />
                    <SpinRing size={72}  border={2} color={cfg.accent}    duration={1.6} opacity={0.6} />

                    {/* pulsing glow disc */}
                    <motion.div
                        animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.15, 0.35, 0.15] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                        style={{
                            position:     'absolute',
                            width:        64,
                            height:       64,
                            borderRadius: '50%',
                            background:   `radial-gradient(circle, ${cfg.primary}, ${cfg.secondary})`,
                            filter:       'blur(12px)',
                        }}
                    />

                    <LogoMark primary={cfg.primary} secondary={cfg.secondary} />
                </div>

                {/* ── label ── */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                    style={{ marginTop: 32, textAlign: 'center' }}
                >
                    <p style={{
                        fontFamily:    "'Inter Variable', sans-serif",
                        fontSize:      15,
                        fontWeight:    600,
                        letterSpacing: '0.05em',
                        color:         '#94a3b8',   /* slate-400 */
                    }}>
                        {label}
                    </p>

                    {/* shimmer progress bar */}
                    <div style={{
                        marginTop:    12,
                        width:        160,
                        height:       3,
                        borderRadius: 99,
                        background:   'rgba(255,255,255,0.06)',
                        overflow:     'hidden',
                        position:     'relative',
                    }}>
                        <motion.div
                            animate={{ x: ['-100%', '200%'] }}
                            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                            style={{
                                position:     'absolute',
                                inset:        0,
                                borderRadius: 99,
                                background:   `linear-gradient(90deg, transparent, ${cfg.primary}cc, transparent)`,
                            }}
                        />
                    </div>

                    {/* scanning dots */}
                    <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                        {[0, 1, 2, 3, 4].map(i => (
                            <motion.span
                                key={i}
                                animate={{
                                    scaleY:  [1, 2.2, 1],
                                    opacity: [0.25, 1, 0.25],
                                }}
                                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.1, ease: 'easeInOut' }}
                                style={{
                                    display:      'block',
                                    width:        3,
                                    height:       12,
                                    borderRadius: 99,
                                    background:   i % 2 === 0 ? cfg.primary : cfg.secondary,
                                }}
                            />
                        ))}
                    </div>
                </motion.div>
            </motion.main>
        </AnimatePresence>
    );
}
