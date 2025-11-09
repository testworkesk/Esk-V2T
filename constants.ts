
import { FormField, FormData } from './types';

export const SCHOOL_APPLICATION_TEMPLATE: FormField[] = [
  { id: 'firstName', label: 'First Name', placeholder: 'e.g., John', description: "The applicant's first name." },
  { id: 'lastName', label: 'Last Name', placeholder: 'e.g., Doe', description: "The applicant's last name." },
  { id: 'idNumber', label: 'ID Number', placeholder: 'e.g., A12345678', description: "A unique identification number." },
  { id: 'dateOfBirth', label: 'Date of Birth', placeholder: 'DDMMYYYY', description: "Date of birth in DDMMYYYY format." },
  { id: 'addressLine1', label: 'Address Line 1', placeholder: 'e.g., 123 Main St', description: "The primary line of the applicant's street address." },
  { id: 'addressLine2', label: 'Address Line 2', placeholder: 'e.g., Apt 4B', description: "The secondary line of the address (optional)." },
  { id: 'city', label: 'City', placeholder: 'e.g., Anytown', description: "The city of residence." },
  { id: 'zipCode', label: 'ZIP Code', placeholder: 'e.g., 12345', description: "The postal or ZIP code." },
];

export const INITIAL_FORM_DATA: FormData = {
    firstName: '',
    lastName: '',
    idNumber: '',
    dateOfBirth: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    zipCode: '',
};
