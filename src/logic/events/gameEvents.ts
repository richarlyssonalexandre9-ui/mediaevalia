/** What the interaction prompt should say about the object under the crosshair. */
export interface InteractionPrompt {
  id: string;
  name: string;
  /** "Inspect", "Open", "Close"... */
  verb: string;
}

export interface InspectionPayload {
  id: string;
  name: string;
  paragraphs: string[];
  /** 1 on the first inspection of this ID. */
  timesInspected: number;
}

/** Every event the logic layer publishes. UI/render/audio only listen. */
export interface GameEvents {
  /** The object under the crosshair (or its prompt) changed. */
  targetChanged: { prompt: InteractionPrompt | null };
  inspectionOpened: InspectionPayload;
  inspectionClosed: { id: string };
  doorStateChanged: { id: string; open: boolean };
}
