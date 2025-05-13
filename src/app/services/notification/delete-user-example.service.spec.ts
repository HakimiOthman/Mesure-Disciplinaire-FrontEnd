import { TestBed } from '@angular/core/testing';

import { DeleteUserExampleService } from './delete-user-example.service';

describe('DeleteUserExampleService', () => {
  let service: DeleteUserExampleService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DeleteUserExampleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
