import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { HeaderComponent } from './header/header';
import { SidebarComponent } from './sidebar/sidebar';
import { ComposeComponent } from './compose/compose';
import { ComposeService } from './compose.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, SidebarComponent, ComposeComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  protected readonly composeService = inject(ComposeService);
  protected readonly router = inject(Router);

  protected isLoginPage(): boolean {
    return this.router.url === '/login' || this.router.url === '/register';
  }
}
