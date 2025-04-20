export class Property{
	id: string;
	oname: string;
	pincode: string;
	area: string;
	city: string;
	building: string;
	locality:string;
	state: string;
	pArea: number;
	l: number; //length
	w: number; //width
	pt: string; //Property Type
	ft: string; //Furnish Type
	bhk: string;
	ameneties: any[];
	nearby: any[];

	swa: boolean = false; //shareWithAgents

	sp: number; // Selling Price
	cs: string; //Construction Status
	assets: any;
	createdBy: string;

	constructor(){
		this.pt = "Apartment";
		this.assets = {imgs: [], vids: []}
		this.ameneties = []
	}
}