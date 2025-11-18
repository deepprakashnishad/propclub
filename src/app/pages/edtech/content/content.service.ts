// subject.service.ts
import { Injectable } from '@angular/core';
import { environment } from './../../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';
import { Content, ContentNode } from './content';

@Injectable({ providedIn: 'root' })
export class ContentService {
  private baseUrl = environment.baseurl + '/content';

  constructor(private http: HttpClient) { }

  getContentTree(topicLevelId: string): Observable<Content[]> {
    return this.http.get<any>(`${this.baseUrl}/content-tree/${topicLevelId}`);
  }

  get(topicLevelId: string): Observable<Content[]> {
    return this.http.get<Content[]>(`${this.baseUrl}/${topicLevelId}`);
  }

  create(topicLevelId: string, content: Content): Observable<Content> {
    return this.http.post<Content>(`${environment.baseurl}/topicLevel/${topicLevelId}/content`, content);
  }

  update(id: string, content: Content): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, content);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  // Inside ContentComponent class
  getContentFromApi(payload: any) {

    //return this.http.post(`${environment.baseurl}/edtech/content/generate-with-ai`, payload)
    // Mock API response
    return new Observable((observer) => {
      setTimeout(() => {
        observer.next({
          "content": [
            {
              "conceptTitle": "Understanding Patterns",
              "detailedExplanation": "Understanding patterns involves recognizing repetitive sequences or arrangements in various contexts such as numbers, shapes, colors, and even everyday routines. By identifying patterns, we can organize information, solve problems more efficiently, and even create new things based on those patterns.",
              "keyPoints": [
                "Patterns are repetitive sequences or designs that occur in different forms.",
                "They help us predict future outcomes and make logical decisions.",
                "Patterns exist in nature, mathematics, art, music, and many other areas.",
                "Recognizing patterns can enhance our problem-solving skills."
              ],
              "analogy": "Think of patterns as clues in a mystery story. Just like how certain clues help detectives solve a case, patterns help us solve puzzles and understand the world around us.",
              "funFact": "Did you know that bees use dance patterns to communicate with each other about the location of food sources? It's like having a secret dance code!",
              "storyboardHints": [
                "Show examples of patterns in nature like the stripes on a zebra or the petals of a flower.",
                "Engage students in a hands-on activity where they can create their own patterns using shapes or colors.",
                "Encourage students to look for patterns in their daily routines or in the world around them."
              ],
              "recommendedMediaType": "Interactive activities, videos showing real-life examples of patterns",
              "estimatedReadingTime": "10 minutes"
            },
            {
              "conceptTitle": "Types of Patterns",
              "detailedExplanation": "Patterns can be classified into various types based on their characteristics. One type of pattern is geometric patterns, which involve shapes and structures repeating in a specific arrangement. Another type is number patterns, where numbers follow a certain sequence or rule, like adding or subtracting a fixed amount each time. Lastly, repeating patterns consist of elements that recur in a predictable manner, such as colors or shapes in a sequence.",
              "keyPoints": [
                "Geometric patterns involve shapes repeating in an organized way.",
                "Number patterns follow a specific rule or sequence.",
                "Repeating patterns have elements that recur predictably."
              ],
              "analogy": "Patterns are like dance steps in a choreography. Each type of pattern is like a different dance routine - some involve specific shapes (geometric patterns), some follow a set sequence of moves (number patterns), and some repeat certain steps in a cycle (repeating patterns).",
              "funFact": "Did you know that honeybees create hexagonal patterns in their beehives? These geometric patterns help them store honey efficiently!",
              "storyboardHints": [
                "Show examples of geometric patterns in nature like honeycomb structures or flower petals.",
                "Demonstrate number patterns with simple sequences like 2, 4, 6, 8, and ask students to identify the rule.",
                "Engage students in finding repeating patterns in everyday objects or designs around them."
              ],
              "recommendedMediaType": "Interactive activities and videos showcasing different types of patterns",
              "estimatedReadingTime": "5 minutes"
            },
            {
              "conceptTitle": "Understanding Patterns",
              "detailedExplanation": "Understanding patterns involves recognizing similarities, repetitions, or rules in data or objects. By identifying patterns, we can predict future occurrences and solve problems more efficiently. Patterns exist in various forms around us, from nature to mathematics to everyday routines.",
              "keyPoints": [
                "Patterns help us make predictions and solve problems effectively.",
                "Patterns can be found in different aspects of our lives.",
                "Recognizing patterns involves looking for similarities, repetitions, or rules."
              ],
              "analogy": "Just like how a song has a repeated chorus that creates a pattern in music, patterns in data or objects repeat or follow a certain rule.",
              "funFact": "Did you know that animals like zebras have patterns on their skin that help them camouflage in the wild?",
              "storyboardHints": [
                "Show examples of patterns in nature like the stripes on a zebra or the petals of a flower.",
                "Create a simple number pattern and ask students to identify the rule or predict the next number."
              ],
              "recommendedMediaType": "Interactive visual presentations or hands-on activities to spot patterns in different scenarios.",
              "estimatedReadingTime": "5 minutes"
            }
          ]
        });
        observer.complete();
      }, 500); // simulate network delay
    });
  }

  getImagePrompts(payload: any) {
    //return this.http.post(`${environment.baseurl}/edtech/content/generate-image-prompts`, payload)
    // Mock API response
    return new Observable((observer) => {
      setTimeout(() => {
        observer.next({
          "imagePrompts": {
            "imagePrompts": [
              {
                "id": 1,
                "prompt": "Bright classroom scene with kids sitting in a row wearing red-blue-red-blue shirts to show a repeating pattern, colorful and playful cartoon style",
                "style": "cartoon illustration",
                "suggestedSize": "full page",
                "negativePrompt": "",
                "notes": ""
              },
              {
                "id": 2,
                "prompt": "Nature scene with trees of increasing height like a growing pattern, each tree taller than the previous one, simple and colorful 2D art",
                "style": "simple illustration",
                "suggestedSize": "full page",
                "negativePrompt": "",
                "notes": ""
              },
            ]
          }
        });
        observer.complete();
      }, 500); // simulate network delay
    });
  }

}
