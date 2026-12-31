/* Duet, 30 Dec 2026: the box that the Free shape's Delay, Phase, Impedance, Cone travel and Port speed graphs model.
   A shell with a round, slot or in-the-wall port is closed (watertight) too, so d.closed cannot say whether it is vented.
   Vented: the tuning the box really gets (the port as built, short or not), the port's own area, and the inside volume with the lining's gain,
   the same three that prtAcoustics uses for the response curve. Anything else (sealed, a wall line, the other families) is modelled as before. */
function prtGraphBox(s, d){
  const V = d && d.G && d.G.fam==='enc' ? d.G.vent : null;
  if(V && ['round','slot','wall'].includes(s.vent) && V.Fb > 0 && V.A > 0) return { ported:true, Vb:d.cavL*prtFillK(s, d.cavL), Fb:V.Fb, Ap:V.A/1e6 };
  return { ported:!(d && d.closed), Vb:d ? d.cavL : 0, Fb:s.pFb, Ap:d && d.closed ? 0 : Math.PI*Math.pow(s.pD/2000, 2) };
}
