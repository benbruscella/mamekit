// Audio facts shared by the compiler and the stream runtime.
/** A speaker channel's share of the mono a listener hears (see GeneratedSpeakerLayout). */
export function speakerChannelWeight(side) {
    return side === 0 ? 1 : 0.5;
}
