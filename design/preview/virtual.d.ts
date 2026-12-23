declare module "virtual:practice" {
  type Part = {
    type?: string; title?: string; paragraphs?: string[]; script?: { speaker: string; text: string }[];
    questions: { id: string; prompt: string; choices: string[] }[];
  };
  const sets: { id: string; section: string; title: string; minutes: number | null; parts: Part[] }[];
  export default sets;
}
