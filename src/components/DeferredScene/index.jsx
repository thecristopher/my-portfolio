import { Component, Suspense, useEffect, useRef, useState } from "react";

// A failed scene chunk must not take the entire portfolio down with it.
class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.unavailable : this.props.children;
  }
}

/** Start loading a scene about a screen before it arrives, and keep it mounted afterwards. */
const DeferredScene = ({ children, placeholder, unavailable, className, id, eager = false }) => {
  const ref = useRef(null);
  const [nearby, setNearby] = useState(eager);

  useEffect(() => {
    if (nearby || eager) return undefined;
    if (!("IntersectionObserver" in window)) {
      setNearby(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearby(true);
      observer.disconnect();
    }, { rootMargin: "900px 0px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [nearby, eager]);

  return (
    <div ref={ref} className={className} id={id}>
      <SceneBoundary unavailable={unavailable}>
        <Suspense fallback={placeholder}>
          {nearby || eager ? children : placeholder}
        </Suspense>
      </SceneBoundary>
    </div>
  );
};

export default DeferredScene;
