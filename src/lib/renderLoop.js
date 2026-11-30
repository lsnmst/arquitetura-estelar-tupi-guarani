// src/lib/renderLoop.js
export function renderWhenVisible(el, frame) {
    let id = null;
    const loop = () => {
        frame();
        id = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting && id === null) loop();
            if (!entry.isIntersecting && id !== null) {
                cancelAnimationFrame(id);
                id = null;
            }
        },
        { rootMargin: "100px" },
    );
    io.observe(el);
    return () => {
        io.disconnect();
        if (id !== null) cancelAnimationFrame(id);
    };
}