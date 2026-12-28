-- La marca es de una persona natural comerciante: el portal deja de presentarla como fundación.
alter table public.empresa alter column nombre set default 'PubliFuturo';
update public.empresa set nombre = 'PubliFuturo', nit = '1104942239-3', telefono = '317 586 7861' where id = 1;
