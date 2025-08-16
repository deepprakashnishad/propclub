// css-loader.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CssLoaderService {
  private mockEditorStyles = `
    .ck-content {
      font-family: 'Arial', sans-serif;
      line-height: 1.5;
      color: #333;

      p {
        margin: 0.8em 0;
        font-size: 1rem;
      }

      h1 {
        font-size: 2rem;
        color: #222;
        margin-bottom: 1rem;
      }

  		h2{
  			font-size: 1.5rem;
	        color: red;
	        margin-bottom: 1rem;
  		}

      table {
        border-collapse: collapse;
        width: 100%;
        margin: 1rem 0;
        
        td, th {
          border: 1px solid #ddd;
          padding: 0.5rem;
        }
      }

      img {
        max-width: 100%;
        height: auto;
      }
    }
  `;

  getEditorContentStyles(): Promise<string> {
    return Promise.resolve(this.mockEditorStyles);
  }
}