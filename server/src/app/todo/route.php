<?php
  
  use Lib\Prisma\Classes\Prisma;
  
  $prisma = Prisma::getInstance();
  
  $todo = $prisma->todo->findMany();
  echo json_encode($todo);