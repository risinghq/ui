type City = { types: [string, string][]; zones: [string][] };
export type TreeRecord = [
  number,
  number,
  number,
  number,
  string,
  string,
  number,
];
export type District = {
  span: number;
  trees: TreeRecord[];
  paths: [number, number[]][];
  rings: number[][];
  buildings: [number, number, number, number, number][];
  canopy: number[];
};

// Zahra Rajabi's Toronto Public Assets stores one gzip member per neighbourhood.
// The first 159 little-endian offsets delimit the 158 members, in city index order.
const base = "https://framerusercontent.com/assets/";

function archiveReader() {
  let archive: Blob | undefined;
  return async (start: number, end: number) => {
    if (archive) return archive.slice(start, end);

    const response = await fetch(base + "QCuwWWMaRqnFmyAB00ofcJUAGMw.bin", {
      headers: { Range: "bytes=" + start + "-" + (end - 1) },
    });
    if (!response.ok) throw Error(response.statusText);
    if (response.status === 206) return response.blob();

    archive = await response.blob();
    return archive.slice(start, end);
  };
}

async function cityIndex() {
  const response = await fetch(base + "vfJ7Mk80RGTeFDFYgtrdh98uPk.gz");
  if (!response.ok) throw Error(response.statusText);
  return unpack<City>(await response.blob());
}

async function unpack<T>(file: Blob): Promise<T> {
  const stream = file.stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).json();
}

export async function atlas() {
  const read = archiveReader();
  const [city, header] = await Promise.all([cityIndex(), read(0, 159 * 4)]);
  const offsets = new DataView(await header.arrayBuffer());

  async function district(index: number) {
    const start = offsets.getUint32(index * 4, true);
    const end = offsets.getUint32(index * 4 + 4, true);
    const packet = await unpack<{ id: number; pilot: District }>(
      await read(start, end),
    );
    if (packet.id !== index || !packet.pilot.trees.length)
      throw Error("Missing tree sample");
    return packet.pilot;
  }
  return { ...city, district };
}
