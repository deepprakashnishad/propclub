import { Component, HostListener, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, ParamMap } from '@angular/router';
import { CounterService } from '../../services/counter.service'; // Import Counter Service
import { NotifierService } from '../../services/notifier.service';
import { AddressService } from '../../services/address.service';
import { AuthenticationService } from './../../services/auth-services/authentication.service';
import { AuthResponse } from './../../services/auth-services/auth-response';
import { FormBuilder, FormGroup, FormControl, FormsModule, ReactiveFormsModule, Validators, ValidatorFn, ValidationErrors} from '@angular/forms';
import { MaterialModules } from './../../../material.module';
import { Observable } from 'rxjs';
import { switchMap, map } from 'rxjs/operators';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { PincodeFetcherComponent } from './../../components/address/pincode-fetcher/pincode-fetcher.component';
import { PersonExactMatchComponent} from './../../components/person/person-exact-match/person-exact-match.component';
import { Address } from './../../components/address/address';
import { SharedModule } from '../../shared.module';

const MismatchPasswordValidator: ValidatorFn = (fg: FormGroup): ValidationErrors | null => {
  const pass = fg.get('materialFormCardPasswordEx');
  const confirmPass = fg.get('materialFormCardConfirmPass');

  if (pass.pristine || confirmPass.pristine) {
    return null;
  }
  var result = pass && confirmPass && pass.value === confirmPass.value ? null : {passwordMismatched: true};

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
    ]),
  ]
})
export class JoinUsComponent implements OnInit {
  successfulDeals: number = 0;
  formStep: number = 1;
  // name: string = "";
  // mobile: string = "";
  // email: string = "";
  // password: string = "";
  // confirmPassword: string = "";
  // address: Address = new Address();

  errors: Array<string> = [];
  cardForm: FormGroup;
  loginForm: FormGroup;
  authResponse: AuthResponse;
  isPassword = true;
  passwordOrText = 'password';
  hide=true;
  private rememberMe=false;
  referrer: any;

  area: any = {};

  referrerMobile: string;

  selectedTab: number = 0;

  otpSent: boolean = true;

  isOTPVerified: boolean = false;

  address: Address;

  private notifier = inject(NotifierService);
  private authService = inject(AuthenticationService);
  private counterService = inject(CounterService);

  constructor(
    private router: Router,
    public fb: FormBuilder,
    private route: ActivatedRoute,
    private addressService: AddressService
  ) {
    this.cardForm = fb.group({
      materialFormCardNameEx: ['', [Validators.required, Validators.minLength(4)]],
      materialFormCardEmailEx: ['', [Validators.email]],
      materialFormCardMobile: ['', [Validators.maxLength(10), Validators.required, Validators.minLength(10), Validators.pattern('[0-9]*')]],
      materialFormCardPasswordEx: ['', [Validators.required, Validators.minLength(4)]],
      materialFormCardOTP: ['', [/*Validators.required, Validators.minLength(6), Validators.maxLength(6)*/]],
      materialFormCardConfirmPass: ['', Validators.required],
    }, {validator: MismatchPasswordValidator});

    this.loginForm = fb.group({
      inputUsername: ['', Validators.required],
      inputPassword: ['', Validators.required],
      inputRememberMe: [false]
    });
  }

  ngOnInit() {
    // Start counter animation on page load
    this.counterService.animateCounter(5000, 2000, (val) => {
      this.successfulDeals = val;
    });

    const errors = this.route.paramMap.pipe(
      map((params)=>params.get('error'))
    );
    this.route.queryParams.subscribe(params=>{
      if(params['referrer'] && params['referrer'].length>10){
        this.referrerMobile = params['referrer'].slice(-10);  
        this.selectedTab = 1;
      }else if(params['referrer']){
        this.referrerMobile = params['referrer'];
        this.selectedTab = 1;
      }
    });

    errors.subscribe(val=>{
      if (val !== null) {
        this.errors.push(val.toString())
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
    if (this.formStep < 3) this.formStep++;
  }

  prevStep() {
    if (this.formStep > 1) this.formStep--;
  }

  onSubmit(): void {
    if (this.cardForm.valid) {
      this.errors = [];
      const name = this.cardForm.get('materialFormCardNameEx').value.trim();
      const password = this.cardForm.get('materialFormCardPasswordEx').value;
      const email = this.cardForm.get('materialFormCardEmailEx').value?.trim();
      const otp = this.cardForm.get('materialFormCardOTP').value?.trim();
      var mobile = "+91" + this.cardForm.get('materialFormCardMobile').value.trim();

      this.authService.signup(
        {name: name, password: password, email: email, mobile: mobile, parent: this.referrer, "otp": otp}
        ).subscribe((authResponse) =>  {
          this.authResponse = authResponse;
          if (authResponse) {
            this.notifier.success('User successfully created');
            this.storeData(this.authResponse);
            this.address.mb = this.authResponse['m'];
            this.address.n = this.authResponse['n'];
            this.address.p = this.authResponse.id;
            this.addressService.add(this.address).subscribe(result => {
              if(result.success){
                this.notifier.success("Address updated successfully");
              }else{
                this.notifier.error("Failed to update address");
              }
            });
            let redirectUrl = this.authService.redirectUrl && this.authService.redirectUrl.indexOf("login")===-1 ? this.authService.redirectUrl : '/dashboard';
            this.router.navigate([redirectUrl]);
          }
        }, error => {
          this.notifier.error(error.error.msg);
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
