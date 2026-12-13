export function computePreviewScale(containerWidth:number, frameWidth:number):number{
 if(!containerWidth||!frameWidth) return 1
 return containerWidth/frameWidth
}
