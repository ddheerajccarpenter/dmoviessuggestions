import { WatchlistManager } from "../watchlist/watchlist-manager";
import { ProfileClient } from "../profile/profile-client";
import { GlassBadge } from "@/components/liquid-glass/glass-badge";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { Probe } from "./probe";
export default async function Test({searchParams}:{searchParams:Promise<{mode?:string,list?:string,tab?:"taste"|"pref"|"history"}>}) {
 const params=await searchParams;
 const film={id:"it1",media_type:"movie",media_id:157336,title:"Interstellar",vote_average:8.4,poster_path:"/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg"};
 const lists=[{id:"default", is_default:true,name:"My Watchlist", watchlist_items:[]},{id:"space",name:"Movies to watch",watchlist_items:[film]},{id:"long",name:"Favourites from different decades",watchlist_items:Array.from({length:16},(_,i)=>({...film,id:"it"+i, media_id:157336+i}))}];
 return <><Probe/>{params.mode==="saved"? <WatchlistManager initialWatchlists={lists} owner="test" initialListId={params.list} /> : params.mode==="profile" ? <div className="p-4"><ProfileClient initialTab={params.tab} profile={{id:"test",taste_profile:{Drama:55,Thriller:30}}} initialHistory={[]} /></div>: <div className="p-4 flex flex-col gap-3">{Array.from({length:28},(_,i)=><div key={i} className="flex items-center gap-3"><GlassButton>Save to Watchlist</GlassButton><GlassBadge>Waiting</GlassBadge></div>)}</div>}</>
}
