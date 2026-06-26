/**
 * Manages a rolling prediction queue to stabilize inference results.
 */
export class PredictionBuffer {
  private buffer: { label: string; confidence: number }[] = [];
  private readonly maxSize = 8;

  /**
   * Pushes a new prediction frame into the rolling queue.
   */
  public push(label: string, confidence: number): void {
    this.buffer.push({ label, confidence });
    if (this.buffer.length > this.maxSize) {
      this.buffer.shift(); // Evict oldest
    }
  }

  /**
   * Runs majority voting and returns the stable label and average confidence.
   */
  public getStablePrediction(): { label: string; confidence: number } {
    if (this.buffer.length === 0) {
      return { label: "UNKNOWN", confidence: 0 };
    }

    // Count class frequencies
    const frequencies: Record<string, number> = {};
    for (const item of this.buffer) {
      frequencies[item.label] = (frequencies[item.label] || 0) + 1;
    }

    // Find the class with majority votes
    let stableLabel = "UNKNOWN";
    let maxVotes = 0;
    for (const label in frequencies) {
      if (frequencies[label] > maxVotes) {
        maxVotes = frequencies[label];
        stableLabel = label;
      }
    }

    // Compute average confidence of the winning class
    const matchingConfidences = this.buffer
      .filter((item) => item.label === stableLabel)
      .map((item) => item.confidence);

    const sum = matchingConfidences.reduce((a, b) => a + b, 0);
    const avgConfidence = sum / (matchingConfidences.length || 1);

    return {
      label: stableLabel,
      confidence: Number(avgConfidence.toFixed(2)),
    };
  }

  public clear(): void {
    this.buffer = [];
  }
}
