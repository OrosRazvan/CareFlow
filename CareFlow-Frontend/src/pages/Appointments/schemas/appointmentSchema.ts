
import { z } from 'zod';

export const appointmentSchema = z
  .object({
    patientId: z.uuid(),
    doctorId: z.uuid(),
    startTime: z.string().min(1),
    endTime: z.string().min(1),
    reason: z.string().trim().min(3).max(500),
    notes: z.string().max(2000),
  })
  .refine(
    (values) =>
      !Number.isNaN(
        new Date(values.startTime).getTime(),
      ) &&
      !Number.isNaN(
        new Date(values.endTime).getTime(),
      ),
    {
      path: ['startTime'],
      message: 'invalidDate',
    },
  )
  .refine(
    (values) =>
      new Date(values.endTime).getTime() >
      new Date(values.startTime).getTime(),
    {
      path: ['endTime'],
      message: 'endAfterStart',
    },
  )
  .refine(
    (values) =>
      new Date(values.startTime).getTime() >
      Date.now(),
    {
      path: ['startTime'],
      message: 'futureDate',
    },
  );

export type AppointmentFormValues = z.infer<
  typeof appointmentSchema
>;

export const toDateTimeLocal = (value: string) => {
  const date = new Date(value);

  const local = new Date(
    date.getTime() -
      date.getTimezoneOffset() * 60_000,
  );

  return local.toISOString().slice(0, 16);
};

export const toAppointmentPayload = (
  values: AppointmentFormValues,
) => ({
  patientId: values.patientId,
  doctorId: values.doctorId,
  startTime: new Date(values.startTime).toISOString(),
  endTime: new Date(values.endTime).toISOString(),
  reason: values.reason.trim(),
  notes: values.notes.trim() || null,
});
