
export interface FormField {
  id: keyof FormData;
  label: string;
  placeholder: string;
  description: string;
}

export interface FormData {
  firstName: string;
  lastName: string;

  idNumber: string;
  dateOfBirth: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  zipCode: string;
}

export enum RecordingState {
  IDLE,
  PREPARING,
  RECORDING,
  PROCESSING,
}
