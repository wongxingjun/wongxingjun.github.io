---
title: "第一个Spark应用--WordCount"
date: "2015-03-30T14:39:54+08:00"
url: "2015/03/30/第一个Spark应用-WordCount/"
categories: ["Spark"]
tags: ["编程", "Spark"]
---

Spark作为新兴的大数据处理技术受到业界和学术界的高度关注，出于兴趣和自己的学习需要，最近开始接触Spark编程，和Hadoop一样，Spark的"Hello,world"就是一个简单的WordCount，这里记录一下完整的实现过程。
<!--more-->

<a id="more"></a>


# 环境说明 {#环境说明}
配置Java，Scala，下载Spark安装包，解压到相应路径下。本例子采用Java-1.6.0_45(64bit)和Scala-2.10.4，spark-1.1.0-bin-hadoop2.4。具体配置在此不做介绍。

# 建立工程 {#建立工程}
编写Spark应用要严格按照规定的目录结构来存放相应文件，建立目录结构如下：
```shell
.
./simple.sbt
./src
./src/main
./src/main/scala
./src/main/scala/SimpleApp.scala
```

# 编写代码 {#编写代码}
```scala
import org.apache.spark.SparkContext
import org.apache.spark.SparkContext._
import org.apache.spark.SparkConf

object SimpleApp{
  def main(args:Array[String]){
    val logFile="/root/spark-1.1.0-bin-hadoop2.4/README.md"
    val conf=new SparkConf().setAppName("SimpleApp")
    val sc=new SparkContext(conf)
    val logData=sc.textFile(logFile,2).cache()
    val counts=logData.flatMap(line=>line.split(" ")).map(word=>(word,1)).reduceByKey((a,b)=>a+b).count()
    println("There are %s words in the file".format(counts))
  }
}
```
保存为SimpleApp.scala

# 编写编译配置 {#编写编译配置}
```sbt
name := "Simple Project"

version := "1.0"

scalaVersion := "2.10.4"

libraryDependencies += "org.apache.spark" %% "spark-core" % "1.1.0"
```
保存为simple.sbt。

# 编译 {#编译}
使用sbt编译项目，自行下载sbt，将sbt目录放到项目文件夹下，编译命令：
```shell
./sbt/sbt package
```
![compile](../../static/figures/first-spark-app/quickstartcompile.jpg)

# 编写执行脚本 {#编写执行脚本}
为了方便提交执行，用脚本写下提交命令
```shell
#!/bin/bash
/root/spark-1.1.0-bin-hadoop2.4/bin/spark-submit \
    --class "SimpleApp" \
    --master local[2] \
    ./target/scala-2.10/simple-project_2.10-1.0.jar
```
保存为run.sh，chmod +x run.sh，放在项目主目录下。这里的local[2]是指的在本地开启2个线程执行。

# 执行 {#执行}
在项目主目录下
```shell
./run.sh
```
![run](../../static/figures/first-spark-app/quickstartrun.jpg)

---

# 用Intellij IDEA开发Spark App {#用Intellij-IDEA开发Spark-App}
开发Spark App还是用IDE比较方便，下面介绍如何使用IDEA写一个简单WordCount

## 新建项目 {#新建项目}
新建一个sbt项目
![new](../../static/figures/first-spark-app/newproject.png)
选择自动导入
![new](../../static/figures/first-spark-app/newproject2.png)
然后需要等待IDEA自动解决相关依赖，完成后项目结构如下：
![new](../../static/figures/first-spark-app/newproject3.png)
在项目下的build.sbt文件中加入依赖包说明
```sbt
libraryDependencies += "org.apache.spark" % "spark-core_2.10" % "1.6.0"
```
保存后IDEA会自动解析并下载相关包，完成后项目结构如下：
![sbt](../../static/figures/first-spark-app/buildsbt.png)

## 添加代码 {#添加代码}
在src/main/scala目录下创建新的object
![code](../../static/figures/first-spark-app/newobject.png)
然后添加代码
```scala
import org.apache.spark.{SparkContext, SparkConf}

/**
  * Created by wangxingjun on 2016/5/8.
  */
object WordCount {
  def main(args:Array[String]): Unit ={
    val conf=new SparkConf()
    val sc=new SparkContext(conf)
    val path=args(0)
    val file=sc.textFile(path)
    val words=file.flatMap(_.split(" ")).map((_,1)).reduceByKey(_+_)
    val count=words.count()
    println("There are %s words in the file".format(count))
  }
}
```

## 编译 {#编译-1}
File->Project Structure->Artifacts
![compile](../../static/figures/first-spark-app/artifacts.png)
![compile](../../static/figures/first-spark-app/artifacts2.png)
之后就开始编译，Build->Build Artifacts->build，片刻之后就可以编译成功
![compile](../../static/figures/first-spark-app/compile.png)
在wordcount.jar文件夹下就可以看到wordcount.jar包

## 运行 {#运行}
将编译好的wordcount.jar包上传运行即可
```shell
spark-submit \
--class WordCount \
--master spark://master:7077 \
--jar /path/to/wordcount.jar/ \
/path/to/file
```
