import { Component, HostListener, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, ParamMap } from '@angular/router';
import { CounterService } from '../../services/counter.service';
import { NotifierService } from '../../services/notifier.service';
import { AddressService } from '../../services/address.service';
import { AuthenticationService } from './../../services/auth-services/authentication.service';
import { AuthResponse } from './../../services/auth-services/auth-response';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators, ValidatorFn, ValidationErrors } from '@angular/forms';
import { MaterialModules } from './../../../material.module';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { PincodeFetcherComponent } from './../../components/address/pincode-fetcher/pincode-fetcher.component';
import { PersonExactMatchComponent } from './../../components/person/person-exact-match/person-exact-match.component';
import { Address } from './../../components/address/address';
import { SharedModule } from '../../shared.module';

const MismatchPasswordValidator: ValidatorFn = (fg: FormGroup): ValidationErrors | null => {
  const pass = fg.get('materialFormCardPasswordEx');
  const confirmPass = fg.get('materialFormCardConfirmPass');

  if (!pass || !confirmPass || pass.pristine || confirmPass.pristine) {
    return null;
  }
  const result = pass.value === confirmPass.value ? null : { passwordMismatched: true };
  confirmPass.setErrors(result);
  return result;
};

@Component({
  selector: 'app-join-us',
  standalone: true,
  imports: [MaterialModules, CommonModule, PincodeFetcherComponent, PersonExactMatchComponent, FormsModule, ReactiveFormsModule, SharedModule],
  templateUrl: './join-us.component.html',
  styleUrls: ['./join-us.component.scss'],
  animations: [
    trigger('fadeIn', [
      state('void', style({ opacity: 0 })),
      transition('void => *', [animate('0.8s ease-in-out')]),
    ]),
    trigger('slideInLeft', [
      state('void', style({ opacity: 0, transform: 'translateX(-50px)' })),
      transition('void => *', [animate('0.8s ease-in-out')]),
    ]),
    trigger('slideInRight', [
      state('void', style({ opacity: 0, transform: 'translateX(50px)' })),
      transition('void => *', [animate('0.8s ease-in-out')]),
    ])
  ]
})
export class JoinUsComponent implements OnInit {
  successfulDeals: number = 0;
  formStep: number = 1;
  errors: string[] = [];
  cardForm: FormGroup;
  loginForm: FormGroup;
  authResponse?: AuthResponse;
  isPassword = true;
  passwordOrText = 'password';
  hide = true;
  private rememberMe = false;
  referrer: any;
  area: any = {};
  referrerMobile: string = '';
  selectedTab: number = 0;
  otpSent: boolean = true;
  isOTPVerified: boolean = false;
  address: Address = new Address();

  private notifier = inject(NotifierService);
  private authService = inject(AuthenticationService);
  private counterService = inject(CounterService);

  // Fix 1: Properly type the form groups
  get step1Form(): FormGroup {
    return this.cardForm.get('step1') as FormGroup;
  }

  get step2Form(): FormGroup {
    return this.cardForm.get('step2') as FormGroup;
  }

  get step3Form(): FormGroup {
    return this.cardForm.get('step3') as FormGroup;
  }

  constructor(
    private router: Router,
    public fb: FormBuilder,
    private route: ActivatedRoute,
    private addressService: AddressService
  ) {
    this.cardForm = this.fb.group({
      step1: this.fb.group({
        materialFormCardNameEx: ['', [Validators.required]],
        materialFormCardMobile: [
          '',
          [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)],
        ],
        materialFormCardEmailEx: ['', [Validators.required, Validators.email]],
      }),
      step2: this.fb.group({
        area: [null],
        referrer: [null],
      }),
      step3: this.fb.group({
        materialFormCardPasswordEx: ['', [Validators.required, Validators.minLength(4)]],
        materialFormCardConfirmPass: ['', Validators.required],
      }, { validators: MismatchPasswordValidator }),
    });

    this.loginForm = this.fb.group({
      inputUsername: ['', Validators.required],
      inputPassword: ['', Validators.required],
      inputRememberMe: [false]
    });
  }

  ngOnInit() {
    this.counterService.animateCounter(5000, 2000, (val) => {
      this.successfulDeals = val;
    });

    this.route.queryParams.subscribe(params => {
      if (params['referrer'] && params['referrer'].length > 10) {
        this.referrerMobile = params['referrer'].slice(-10);  
        this.selectedTab = 1;
      } else if (params['referrer']) {
        this.referrerMobile = params['referrer'];
        this.selectedTab = 1;
      }
    });

    this.route.paramMap.pipe(
      map((params) => params.get('error'))
    ).subscribe(val => {
        if (val !== null) {
          this.errors.push(val.toString());
          this.notifier.error(val.toString());
        }
      });

    const errors$ = this.route.paramMap.pipe(
      map((params) => params.get('error'))
    );
    
    errors$.subscribe(val => {
      if (val !== null) {
        this.errors.push(val.toString());
        this.notifier.error(val.toString());
      }
    });
  }


  @HostListener('window:scroll', [])
  onScroll() {
    const formSection = document.querySelector('.form-section') as HTMLElement;
    const infoSection = document.querySelector('.info-section') as HTMLElement;

    if (formSection && infoSection) {
      const triggerPoint = window.innerHeight * 0.75;
      if (formSection.getBoundingClientRect().top < triggerPoint) {
        formSection.classList.add('show');
      }
      if (infoSection.getBoundingClientRect().top < triggerPoint) {
        infoSection.classList.add('show');
      }
    }
  }

  nextStep() {
    const stepGroup = this.cardForm.get(`step${this.formStep}`) as FormGroup;

    if (stepGroup.invalid) {
      stepGroup.markAllAsTouched();
      return;
    }
    if (this.formStep < 3) this.formStep++;
  }

  prevStep() {
    if (this.formStep > 1) this.formStep--;
  }

  onSubmit(): void {
    if (this.cardForm.valid) {
      this.errors = [];
      const step1 = this.cardForm.get('step1') as FormGroup;
      const step3 = this.cardForm.get('step3') as FormGroup;
      
      const name = step1.get('materialFormCardNameEx')?.value?.trim();
      const password = step3.get('materialFormCardPasswordEx')?.value;
      const email = step1.get('materialFormCardEmailEx')?.value?.trim();
      const mobile = "+91" + step1.get('materialFormCardMobile')?.value?.trim();

      this.authService.signup(
        { name, password, email, mobile, parent: this.referrer }
      ).subscribe({
        next: (authResponse) => {
          this.authResponse = authResponse;
          if (authResponse["success"]) {
            this.notifier.success('User successfully created');
            this.storeData(authResponse);
            this.address.mb = authResponse['m'];
            this.address.n = authResponse['n'];
            this.address.p = authResponse.id;
            
            this.addressService.add(this.address).subscribe({
              next: (result) => {
                if (result.success) {
                  this.notifier.success("Address updated successfully");
                } else {
                  this.notifier.error("Failed to update address");
                }
              }
            });
            
            const redirectUrl = this.authService.redirectUrl && 
              !this.authService.redirectUrl.includes("login") ? 
              this.authService.redirectUrl : '/dashboard';
            this.router.navigate([redirectUrl]);
          }else{
            this.notifier.error(authResponse["msg"] || 'Registration failed');  
          }
        },
        error: (error) => {
          this.notifier.error(error.error?.msg || 'Registration failed');
        }
      });
    }
  }

  clearForm(): void {
    // this.cardForm.reset()
    this.cardForm.markAsPristine()
    this.cardForm.markAsUntouched()
    this.cardForm.updateValueAndValidity()
    this.loginForm.reset()
    this.loginForm.markAsPristine()
    this.loginForm.markAsUntouched()
    this.loginForm.updateValueAndValidity()
  }

  login(): void {
    if (this.loginForm.valid) {
      this.errors = [];
      var username = this.loginForm.get('inputUsername').value.trim();
      const password = this.loginForm.get('inputPassword').value;
      this.rememberMe = this.loginForm.controls['inputRememberMe'].value;
      if(username.indexOf("@")<0 && username.length===10){
        username = "+91"+username;
      }
      this.authService.login(
        { username: username, password: password }
      ).subscribe((authResponse) => {
        this.authResponse = authResponse;
        if (this.authResponse) {
          this.notifier.success("Login successful");
          this.storeData(this.authResponse);
          this.clearForm();
          if(authResponse.iprr && authResponse.iprr===1){
            this.notifier.info("Please reset your password from profile page");
            this.router.navigate(["reset-password"]);  
          }
          let redirectUrl = this.authService.redirectUrl && this.authService.redirectUrl.indexOf("login")===-1 ? this.authService.redirectUrl : '/dashboard';
          console.log(redirectUrl);
          this.router.navigate([redirectUrl]);
        }
      }, (error) => {
        this.notifier.error("Login failed");
        this.errors.push(error.error.msg);
      });
    } else {
      this.notifier.error("Username and password required");
    }
  }

  storeData(authResponse){
    var data = authResponse;
    data.permissions = this.getPermissionList(authResponse.permissions);
    data.role = authResponse.r.name
    if (this.rememberMe) { 
      this.authService.storeLocalData(data, "LOCAL_STORAGE")
    } 
    this.authService.storeLocalData(data, "SESSION_STORAGE")
  }

  getPermissionList(permissions){
    const permissionList = [];
    for (let i = permissions.length - 1; i >= 0; i--) {
      permissionList.push(permissions[i].permission);
    }
    return permissionList.join(',');
  }

  navigateTo(path) {
    console.log("Navigation called");
    //this.router.navigate([path]);
  }

  referrerSelected(event){
    if(event.person){
      this.referrer = event.person;
    }else{
      this.referrer = event;
    }
  }

  openTnC(){
    console.log("To be implemented");
  }

  areaSelected(event){
    this.address = event;
  }
}
