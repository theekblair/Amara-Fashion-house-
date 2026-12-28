import type { Metadata, Viewport } from "next";
export const metadata:Metadata={title:"Ember Kitchen Staff",manifest:"/kitchen/manifest.webmanifest",appleWebApp:{capable:true,title:"Ember Kitchen"}};
export const viewport:Viewport={themeColor:"#201510"};
export default function KitchenLayout({children}:{children:React.ReactNode}){return children;}
