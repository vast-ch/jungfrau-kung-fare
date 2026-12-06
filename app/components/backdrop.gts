import type { TOC } from '@ember/component/template-only';

// The 80s behind everything: stars, a striped sun on the horizon, a laser grid
// rolling towards you, and TV lines on top. Only looks, never in the way.
const Backdrop: TOC<object> = <template>
  <div
    class="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    aria-hidden="true"
  >
    <div
      class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#3a1a73_0%,#160935_40%,#05010f_75%)]"
    ></div>
    <div
      class="absolute inset-0 opacity-70 [background-image:radial-gradient(1px_1px_at_10%_20%,#fff_50%,transparent_51%),radial-gradient(1px_1px_at_30%_8%,#fff_50%,transparent_51%),radial-gradient(1.5px_1.5px_at_55%_25%,#a5fbff_50%,transparent_51%),radial-gradient(1px_1px_at_75%_12%,#fff_50%,transparent_51%),radial-gradient(1.5px_1.5px_at_90%_30%,#ff8fe9_50%,transparent_51%),radial-gradient(1px_1px_at_20%_40%,#fff_50%,transparent_51%),radial-gradient(1px_1px_at_65%_45%,#fff_50%,transparent_51%)]"
    ></div>
    <div
      class="absolute start-1/2 top-[58vh] size-[min(70vw,28rem)] -translate-x-1/2 -translate-y-[85%] rounded-full synth-sun opacity-90 blur-[0.5px] rtl:translate-x-1/2"
    ></div>
    <div
      class="absolute inset-x-0 top-[58vh] h-px bg-pink shadow-[0_0_1.5rem_0.4rem_rgb(255_43_214/0.7)]"
    ></div>
    <div
      class="absolute -inset-x-1/2 top-[58vh] bottom-0 animate-grid synth-grid"
    ></div>
    <div
      class="absolute inset-x-0 top-[58vh] bottom-0 bg-gradient-to-b from-transparent via-night-950/40 to-night-950"
    ></div>
    <div class="absolute inset-0 scanlines"></div>
  </div>
</template>;

export default Backdrop;
