export type Place = {id:string;name:string;tags:string[];x:number;y:number};
export type Context = {interest:string;visits:string[];position:{x:number;y:number}};
export type Proposal = Place & {score:number;reason:string};
export class MerchantAgent {
  constructor(private place:Place) {}
  propose(context:Context):Proposal {
    const match=this.place.tags.includes(context.interest);
    const fresh=!context.visits.includes(this.place.id);
    const distance=Math.hypot(this.place.x-context.position.x,this.place.y-context.position.y);
    return {...this.place,score:(match?4:0)+(fresh?6:0)-distance/1500,reason:`${match?'Coincide con tus intereses':'Exploración adicional'} · ${fresh?'Sin descubrir':'Ya visitado'}`};
  }
}
export class GuideAgent {
  coordinate(agents:MerchantAgent[],context:Context):Proposal[] {
    return agents.map(agent=>agent.propose(context)).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
  }
}
export class QuestAgent {
  evaluate(targets:string[],visits:string[]) {
    const completed=targets.filter(id=>visits.includes(id)).length;
    return {completed,total:targets.length,done:targets.length>0&&completed===targets.length};
  }
}
export class ExplorationCoordinator {
  private guide=new GuideAgent();
  private quest=new QuestAgent();
  private merchants:MerchantAgent[];
  constructor(places:Place[]){this.merchants=places.map(p=>new MerchantAgent(p));}
  plan(context:Context){return this.guide.coordinate(this.merchants,context);}
  progress(targets:string[],visits:string[]){return this.quest.evaluate(targets,visits);}
}
