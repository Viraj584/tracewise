export interface Section {
  id:string
  title:string
  tags:string[]
  paragraphs:string[]
  rules:string[]
  example:string
  practice:[string,string][]
  lab?:string
  /** 3D scene id from ../scenes/ids.ts */
  scene?:string
}
export interface Chapter {id:string; title:string; summary:string; sections:Section[]; /** 'machine' = the working-machine part beyond the syllabus */ part?:'syllabus'|'machine'}
export function lesson(id:string,title:string,tags:string,paragraphs:string[],rules:string[],example:string,question:string,answer:string,lab?:string):Section {
  return {id,title,tags:tags ? tags.split('|') : [],paragraphs,rules,example,practice:[[question,answer]],lab}
}
