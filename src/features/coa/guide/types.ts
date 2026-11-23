export interface Section {
  id:string
  title:string
  tags:string[]
  paragraphs:string[]
  rules:string[]
  example:string
  practice:[string,string][]
  lab?:string
}
export interface Chapter {id:string; title:string; summary:string; sections:Section[]}
export function lesson(id:string,title:string,tags:string,paragraphs:string[],rules:string[],example:string,question:string,answer:string,lab?:string):Section {
  return {id,title,tags:tags ? tags.split('|') : [],paragraphs,rules,example,practice:[[question,answer]],lab}
}
