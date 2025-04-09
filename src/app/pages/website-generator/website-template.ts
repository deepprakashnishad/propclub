export class WebsiteTemplate{
	id: string;
	name: string;
	category: string;
	theme: string;
	pagePath: string;
	html: string;
	variables: any;
	assets: any;
	tags: Array<string>;

	constructor() {
		this.tags = [];
		this.assets = {imgs: [], vids: []};
	}

	static fromJSON(data: any): WebsiteTemplate{
		const template: WebsiteTemplate = new WebsiteTemplate();

		template.id = data['id'];
		template.name = data['name'];
		template.pagePath = data['pagePath'];
		template.html = data['html'];
		template.variables = data['variables'];
		template.assets = data['assets'];
		template.theme = data['theme'];
		template.category = data['category'];
		template.tags = data['tags'];

		return template;
	}
}