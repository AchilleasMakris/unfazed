/** The photo of a laptop in its frame. The frame stands still and the room moves a little behind it as the page goes by (components.css), and what lies on the laptop moves with it. */
export const Room = ({ children }: { children: React.ReactNode }) => <span className="window"><span className="room">{children}</span></span>;
