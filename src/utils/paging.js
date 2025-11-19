// Simple paging helpers: allocate / deallocate frames

// frames: array of { frameIndex, pid: string|null, pageNumber: number|null }
// returns { frames, pageTable } where pageTable is { pid: [{ pageNumber, frameIndex }, ...] }
export function allocateProcess(frames, pid, numPages) {
  const updatedFrames = frames.map((f) => ({ ...f }));
  const freeFrames = updatedFrames.filter((f) => !f.pid);

  if (freeFrames.length < numPages) {
    return { success: false, message: "Not enough free frames", frames, pageTable: {} };
  }

  const pageTableEntries = [];
  let pagesAllocated = 0;

  for (let i = 0; i < updatedFrames.length && pagesAllocated < numPages; i++) {
    if (!updatedFrames[i].pid) {
      updatedFrames[i].pid = pid;
      updatedFrames[i].pageNumber = pagesAllocated;
      pageTableEntries.push({
        pageNumber: pagesAllocated,
        frameIndex: updatedFrames[i].frameIndex,
      });
      pagesAllocated += 1;
    }
  }

  return {
    success: true,
    frames: updatedFrames,
    pageTable: {
      pid,
      entries: pageTableEntries,
    },
  };
}

export function deallocateProcess(frames, pid) {
  const updatedFrames = frames.map((f) =>
    f.pid === pid
      ? { ...f, pid: null, pageNumber: null }
      : { ...f }
  );
  return {
    frames: updatedFrames,
  };
}
