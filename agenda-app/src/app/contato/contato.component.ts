import { Component, OnInit } from '@angular/core';
import { Contato } from './contato';
import { ContatoService } from '../contato.service';

import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog'

import { ContatoDetalheComponent } from '../contato-detalhe/contato-detalhe.component'
import { PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'app-contato',
  templateUrl: './contato.component.html',
  styleUrls: ['./contato.component.css']
})
export class ContatoComponent implements OnInit {

  formulario : FormGroup;
  contatos: Contato[] = [];
  colunas: string[] = ['foto', 'id', 'nome', 'email', 'favorito'];
  totalElementos = 0;
  pagina = 0;
  tamanho = 5;
  pageSizeOptions: number[] = [5];

  constructor(
    private service : ContatoService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.montarFormulario();
    this.listarContatos(this.pagina, this.tamanho);
  }

  listarContatos(pagina, tamanho){
    this.service.list(pagina, tamanho).subscribe( resposta => {
      this.contatos = resposta.content;
      this.totalElementos = resposta.totalElements;
      this.pagina = resposta.number;
    });
  }

  montarFormulario(){
    this.formulario = this.fb.group({
      nome: ['', Validators.required],
      email: ['',  [Validators.required, Validators.email] ]
    });
  }

  favoritar(contato: Contato){
    this.service.favorite(contato).subscribe( resposta => {
      contato.favorito = !contato.favorito;
    });
  }

  onSubmit(){
    const formValues = this.formulario.value;
    const contato: Contato = new Contato(formValues.nome, formValues.email);
      this.service.save(contato).subscribe( resposta => {
        this.listarContatos(this.pagina, this.tamanho);
        this.snackBar.open(`Contato ${resposta.nome} salvo com sucesso!`, 'Fechar', {
        duration: 3000, // tempo em ms
        horizontalPosition: 'center',
        verticalPosition: 'top'
      })
        this.formulario.reset();
    })
  }

  uploadFoto(event , contato){
    const files = event.target.files;
    if(files){
      const foto = files[0];
      const formData: FormData = new FormData();
      formData.append("foto", foto);
      this.service.upload(contato, formData).subscribe( resposta => {
        this.listarContatos(this.pagina, this.tamanho);
      });
    }
  }

  visualizarContato(contato: Contato){
    this.dialog.open(ContatoDetalheComponent, {
      width: '400px',
      height: '450px',
      data: contato
    });
  }

  paginar(event: PageEvent){
    this.pagina = event.pageIndex;
    this.listarContatos(this.pagina, this.tamanho);
  }
  
}
